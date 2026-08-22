import math
import re
from contextlib import asynccontextmanager

from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from psycopg import IntegrityError

from .database import check_database, get_connection, initialize_database
from .auth import (
    ACCESS_TOKEN_MINUTES,
    COOKIE_NAME,
    COOKIE_SECURE,
    CurrentUser,
    authenticate,
    create_access_token,
    create_profesor_qr,
    get_current_user,
    generate_temporary_password,
    password_hash,
    require_roles,
    seed_development_users,
)
from .schemas import (
    AuthUser,
    ChangePasswordRequest,
    CuentaDocenteResult,
    CuentaDocenteStatus,
    LoginRequest,
    Profesor,
    ProfesorCreate,
    ProfesorList,
    ProfesorUpdate,
    normalize_cedula,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    seed_development_users()
    yield


app = FastAPI(
    title="SPDE API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None,
    openapi_url=None,
    redoc_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def row_to_profesor(row: dict) -> Profesor:
    data = dict(row)
    data["qr_value"] = create_profesor_qr(data["id"])
    return Profesor.model_validate(data)


def require_profesor(profesor_id: int) -> dict:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, tipo_cedula, cedula, nombre, especialidad, correo, telefono, estado FROM profesores WHERE id = %s",
            (profesor_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Profesor no encontrado")
    return row


@app.get("/api/health")
def health() -> dict[str, str]:
    check_database()
    return {"status": "ok", "database": "connected"}


@app.post("/api/auth/login", response_model=AuthUser)
def login(payload: LoginRequest, response: Response) -> CurrentUser:
    user = authenticate(payload.cedula, payload.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Cédula o contraseña incorrectas")
    response.set_cookie(
        key=COOKIE_NAME,
        value=create_access_token(user),
        max_age=ACCESS_TOKEN_MINUTES * 60,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="strict",
        path="/",
    )
    return user


@app.get("/api/auth/me", response_model=AuthUser)
def me(user: Annotated[CurrentUser, Depends(get_current_user)]) -> CurrentUser:
    return user


@app.post("/api/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> Response:
    response.delete_cookie(COOKIE_NAME, path="/", secure=COOKIE_SECURE, samesite="strict")
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@app.post("/api/auth/change-password", response_model=AuthUser)
def change_password(
    payload: ChangePasswordRequest,
    user: Annotated[CurrentUser, Depends(get_current_user)],
) -> CurrentUser:
    if authenticate(user.cedula, payload.current_password) is None:
        raise HTTPException(status_code=400, detail="La contraseña temporal no es correcta")
    if payload.current_password == payload.new_password:
        raise HTTPException(status_code=400, detail="La nueva contraseña debe ser diferente")
    with get_connection() as connection:
        connection.execute(
            "UPDATE usuarios SET password_hash = %s, must_change_password = FALSE WHERE id = %s",
            (password_hash.hash(payload.new_password), user.id),
        )
    user.must_change_password = False
    return user


@app.get("/api/profesores", response_model=ProfesorList)
def list_profesores(
    search: str = Query(default="", max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=8, ge=1, le=100),
    _: Annotated[CurrentUser, Depends(require_roles("directora"))] = None,
) -> ProfesorList:
    clean_search = search.strip()
    if len(re.sub(r"\D", "", clean_search)) == 9 and not re.search(r"[A-Za-z]", clean_search):
        clean_search = normalize_cedula(clean_search, "nacional")
    term = f"%{clean_search}%"
    where = "WHERE nombre ILIKE %s OR cedula ILIKE %s OR especialidad ILIKE %s OR correo ILIKE %s"
    params = (term, term, term, term)
    with get_connection() as connection:
        total = connection.execute(f"SELECT COUNT(*) AS total FROM profesores {where}", params).fetchone()["total"]
        rows = connection.execute(
            f"""SELECT id, tipo_cedula, cedula, nombre, especialidad, correo, telefono, estado
                FROM profesores {where} ORDER BY nombre LIMIT %s OFFSET %s""",
            (*params, page_size, (page - 1) * page_size),
        ).fetchall()
    return ProfesorList(
        items=[row_to_profesor(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=max(1, math.ceil(total / page_size)),
    )


@app.get("/api/profesores/me", response_model=Profesor)
def get_my_profesor_profile(
    user: Annotated[CurrentUser, Depends(require_roles("docente"))],
) -> Profesor:
    with get_connection() as connection:
        row = connection.execute(
            """SELECT p.id, p.tipo_cedula, p.cedula, p.nombre, p.especialidad, p.correo, p.telefono, p.estado
               FROM profesores p JOIN usuarios u ON u.profesor_id = p.id
               WHERE u.id = %s""",
            (user.id,),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="La cuenta no está vinculada a un perfil docente")
    return row_to_profesor(row)


def account_status_for_profesor(profesor_id: int) -> dict | None:
    require_profesor(profesor_id)
    with get_connection() as connection:
        return connection.execute(
            "SELECT activo, must_change_password FROM usuarios WHERE profesor_id = %s AND rol = 'docente'",
            (profesor_id,),
        ).fetchone()


@app.get("/api/profesores/{profesor_id}/cuenta", response_model=CuentaDocenteStatus)
def get_profesor_account(
    profesor_id: int,
    _: Annotated[CurrentUser, Depends(require_roles("directora"))],
) -> CuentaDocenteStatus:
    account = account_status_for_profesor(profesor_id)
    return CuentaDocenteStatus(
        existe=account is not None,
        activa=bool(account["activo"]) if account else False,
        cambio_password_pendiente=bool(account["must_change_password"]) if account else False,
    )


@app.post("/api/profesores/{profesor_id}/cuenta", response_model=CuentaDocenteResult, status_code=201)
def create_profesor_account(
    profesor_id: int,
    _: Annotated[CurrentUser, Depends(require_roles("directora"))],
) -> CuentaDocenteResult:
    profesor = require_profesor(profesor_id)
    if account_status_for_profesor(profesor_id) is not None:
        raise HTTPException(status_code=409, detail="El docente ya tiene una cuenta")
    temporary_password = generate_temporary_password()
    with get_connection() as connection:
        connection.execute(
            """INSERT INTO usuarios (profesor_id, cedula, nombre, password_hash, rol, activo, must_change_password)
               VALUES (%s, %s, %s, %s, 'docente', TRUE, TRUE)""",
            (profesor_id, profesor["cedula"], profesor["nombre"], password_hash.hash(temporary_password)),
        )
    return CuentaDocenteResult(existe=True, activa=True, cambio_password_pendiente=True, password_temporal=temporary_password)


@app.post("/api/profesores/{profesor_id}/cuenta/reset-password", response_model=CuentaDocenteResult)
def reset_profesor_password(
    profesor_id: int,
    _: Annotated[CurrentUser, Depends(require_roles("directora"))],
) -> CuentaDocenteResult:
    profesor = require_profesor(profesor_id)
    account = account_status_for_profesor(profesor_id)
    if account is None:
        raise HTTPException(status_code=404, detail="El docente todavía no tiene una cuenta")
    temporary_password = generate_temporary_password()
    with get_connection() as connection:
        connection.execute(
            """UPDATE usuarios SET password_hash = %s, must_change_password = TRUE,
               updated_at = CURRENT_TIMESTAMP WHERE profesor_id = %s AND rol = 'docente'""",
            (password_hash.hash(temporary_password), profesor_id),
        )
    return CuentaDocenteResult(existe=True, activa=bool(account["activo"]), cambio_password_pendiente=True, password_temporal=temporary_password)


@app.patch("/api/profesores/{profesor_id}/cuenta/estado", response_model=CuentaDocenteStatus)
def toggle_profesor_account(
    profesor_id: int,
    _: Annotated[CurrentUser, Depends(require_roles("directora"))],
) -> CuentaDocenteStatus:
    profesor = require_profesor(profesor_id)
    account = account_status_for_profesor(profesor_id)
    if account is None:
        raise HTTPException(status_code=404, detail="El docente todavía no tiene una cuenta")
    new_status = not account["activo"]
    with get_connection() as connection:
        connection.execute(
            "UPDATE usuarios SET activo = %s, updated_at = CURRENT_TIMESTAMP WHERE profesor_id = %s AND rol = 'docente'",
            (new_status, profesor_id),
        )
    return CuentaDocenteStatus(existe=True, activa=bool(new_status), cambio_password_pendiente=bool(account["must_change_password"]))


@app.get("/api/profesores/{profesor_id}", response_model=Profesor)
def get_profesor(profesor_id: int, _: Annotated[CurrentUser, Depends(require_roles("directora"))]) -> Profesor:
    return row_to_profesor(require_profesor(profesor_id))


@app.post("/api/profesores", response_model=Profesor, status_code=status.HTTP_201_CREATED)
def create_profesor(payload: ProfesorCreate, _: Annotated[CurrentUser, Depends(require_roles("directora"))]) -> Profesor:
    try:
        with get_connection() as connection:
            cursor = connection.execute(
                """INSERT INTO profesores (tipo_cedula, cedula, nombre, especialidad, correo, telefono, estado)
                   VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING id""",
                (payload.tipo_cedula, payload.cedula, payload.nombre, payload.especialidad, payload.correo, payload.telefono, payload.estado),
            )
            profesor_id = cursor.fetchone()["id"]
    except IntegrityError as error:
        raise HTTPException(status_code=409, detail="La cédula o el correo ya están registrados") from error
    return row_to_profesor(require_profesor(profesor_id))


@app.put("/api/profesores/{profesor_id}", response_model=Profesor)
def update_profesor(profesor_id: int, payload: ProfesorUpdate, _: Annotated[CurrentUser, Depends(require_roles("directora"))]) -> Profesor:
    require_profesor(profesor_id)
    try:
        with get_connection() as connection:
            connection.execute(
                """UPDATE profesores SET tipo_cedula = %s, cedula = %s, nombre = %s, especialidad = %s, correo = %s,
                   telefono = %s, estado = %s, updated_at = CURRENT_TIMESTAMP WHERE id = %s""",
                (payload.tipo_cedula, payload.cedula, payload.nombre, payload.especialidad, payload.correo, payload.telefono, payload.estado, profesor_id),
            )
            connection.execute(
                """UPDATE usuarios SET cedula = %s, nombre = %s
                   WHERE profesor_id = %s AND rol = 'docente'""",
                (payload.cedula, payload.nombre, profesor_id),
            )
    except IntegrityError as error:
        raise HTTPException(status_code=409, detail="La cédula o el correo ya están registrados") from error
    return row_to_profesor(require_profesor(profesor_id))


@app.patch("/api/profesores/{profesor_id}/estado", response_model=Profesor)
def toggle_profesor_status(profesor_id: int, _: Annotated[CurrentUser, Depends(require_roles("directora"))]) -> Profesor:
    profesor = require_profesor(profesor_id)
    new_status = "Inactivo" if profesor["estado"] == "Activo" else "Activo"
    with get_connection() as connection:
        connection.execute(
            "UPDATE profesores SET estado = %s, updated_at = CURRENT_TIMESTAMP WHERE id = %s",
            (new_status, profesor_id),
        )
    return row_to_profesor(require_profesor(profesor_id))


@app.delete("/api/profesores/{profesor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_profesor(profesor_id: int, _: Annotated[CurrentUser, Depends(require_roles("directora"))]) -> Response:
    require_profesor(profesor_id)
    with get_connection() as connection:
        connection.execute("DELETE FROM usuarios WHERE profesor_id = %s AND rol = 'docente'", (profesor_id,))
        connection.execute("DELETE FROM profesores WHERE id = %s", (profesor_id,))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
