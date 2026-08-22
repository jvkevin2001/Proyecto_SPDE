import os
import secrets
import string
from datetime import datetime, timedelta, timezone
from typing import Annotated, Literal

import jwt
from fastapi import Cookie, Depends, HTTPException, status
from jwt import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel

from .database import get_connection

Role = Literal["docente", "directora", "ti"]
password_hash = PasswordHash.recommended()
JWT_SECRET = os.getenv("JWT_SECRET", "desarrollo-cambiar-esta-clave-antes-de-produccion")
JWT_ALGORITHM = "HS256"
JWT_ISSUER = "spde-api"
JWT_AUDIENCE = "spde-frontend"
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "30"))
COOKIE_NAME = "spde_access_token"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"


class CurrentUser(BaseModel):
    id: int
    cedula: str
    nombre: str
    rol: Role
    must_change_password: bool = False


DEVELOPMENT_USERS = (
    ("1-0000-0001", "Dirección Iztarú", "directora", "DEV_DIRECTORA_PASSWORD"),
    ("1-0000-0003", "Soporte TI", "ti", "DEV_TI_PASSWORD"),
)


def seed_development_users() -> None:
    if os.getenv("SEED_DEVELOPMENT_USERS", "false").lower() != "true":
        return
    with get_connection() as connection:
        for cedula, nombre, rol, env_name in DEVELOPMENT_USERS:
            legacy_env_name = env_name.replace("DEV_", "DEMO_")
            plain_password = os.getenv(env_name) or os.getenv(legacy_env_name, "")
            if len(plain_password) < 8:
                raise RuntimeError(f"{env_name} debe contener al menos 8 caracteres para la clave temporal")
            connection.execute(
                """INSERT INTO usuarios (cedula, nombre, password_hash, rol, activo, must_change_password)
                   VALUES (%s, %s, %s, %s, TRUE, TRUE)
                   ON CONFLICT DO NOTHING""",
                (cedula, nombre, password_hash.hash(plain_password), rol),
            )


def authenticate(cedula: str, password: str) -> CurrentUser | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, cedula, nombre, password_hash, rol, must_change_password FROM usuarios WHERE lower(cedula) = lower(%s) AND activo = TRUE",
            (cedula.strip(),),
        ).fetchone()
    if row is None or not password_hash.verify(password, row["password_hash"]):
        return None
    return CurrentUser(id=row["id"], cedula=row["cedula"], nombre=row["nombre"], rol=row["rol"], must_change_password=bool(row["must_change_password"]))


def create_access_token(user: CurrentUser, expires_delta: timedelta | None = None) -> str:
    now = datetime.now(timezone.utc)
    expires = now + (expires_delta or timedelta(minutes=ACCESS_TOKEN_MINUTES))
    return jwt.encode(
        {
            "sub": str(user.id),
            "cedula": user.cedula,
            "nombre": user.nombre,
            "role": user.rol,
            "iat": now,
            "exp": expires,
            "iss": JWT_ISSUER,
            "aud": JWT_AUDIENCE,
        },
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )


def create_profesor_qr(profesor_id: int) -> str:
    token = jwt.encode(
        {"sub": str(profesor_id), "type": "profesor_qr", "iss": JWT_ISSUER, "aud": "spde-qr"},
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )
    return f"SPDE:PROFESOR:{token}"


def get_current_user(token: Annotated[str | None, Cookie(alias=COOKIE_NAME)] = None) -> CurrentUser:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Sesión inválida o expirada",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_error
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            audience=JWT_AUDIENCE,
            issuer=JWT_ISSUER,
        )
        user_id = int(payload["sub"])
    except (InvalidTokenError, KeyError, TypeError, ValueError) as error:
        raise credentials_error from error
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, cedula, nombre, rol, must_change_password FROM usuarios WHERE id = %s AND activo = TRUE",
            (user_id,),
        ).fetchone()
    if row is None or row["rol"] != payload.get("role"):
        raise credentials_error
    return CurrentUser.model_validate(dict(row))


def require_roles(*allowed_roles: Role):
    def dependency(user: Annotated[CurrentUser, Depends(get_current_user)]) -> CurrentUser:
        if user.must_change_password:
            raise HTTPException(status_code=403, detail="Debe cambiar su contraseña temporal antes de continuar")
        if user.rol not in allowed_roles:
            raise HTTPException(status_code=403, detail="No tiene permisos para realizar esta acción")
        return user

    return dependency


def generate_temporary_password(length: int = 16) -> str:
    alphabet = string.ascii_letters + string.digits + "!@#$%"
    while True:
        value = "".join(secrets.choice(alphabet) for _ in range(length))
        if any(c.islower() for c in value) and any(c.isupper() for c in value) and any(c.isdigit() for c in value) and any(c in "!@#$%" for c in value):
            return value
