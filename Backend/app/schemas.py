from typing import Literal

import re

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

EstadoProfesor = Literal["Activo", "Inactivo"]
TipoCedula = Literal["nacional", "dimex", "pasaporte"]


def normalize_cedula(value: str, tipo: TipoCedula | None = None) -> str:
    clean = value.strip()
    if tipo == "pasaporte":
        normalized = re.sub(r"[^A-Za-z0-9]", "", clean).upper()
        if not 5 <= len(normalized) <= 20:
            raise ValueError("El pasaporte debe tener entre 5 y 20 caracteres alfanuméricos")
        return normalized

    digits = re.sub(r"\D", "", clean)
    if tipo == "nacional" or (tipo is None and len(digits) == 9):
        if len(digits) != 9 or digits[0] == "0":
            raise ValueError("La cédula nacional debe tener 9 dígitos, por ejemplo 1-1111-1111")
        return f"{digits[0]}-{digits[1:5]}-{digits[5:]}"
    if tipo == "dimex":
        if len(digits) not in (11, 12):
            raise ValueError("El DIMEX debe tener 11 o 12 dígitos")
        return digits
    return re.sub(r"\s+", "", clean).upper()


def normalize_phone(value: str) -> str:
    digits = re.sub(r"\D", "", value)
    if len(digits) == 11 and digits.startswith("506"):
        digits = digits[3:]
    if len(digits) != 8:
        raise ValueError("El teléfono debe tener 8 dígitos, por ejemplo 8888-9999")
    return f"{digits[:4]}-{digits[4:]}"


class ProfesorBase(BaseModel):
    tipo_cedula: TipoCedula = "nacional"
    cedula: str = Field(min_length=5, max_length=30)
    nombre: str = Field(min_length=3, max_length=150)
    especialidad: str = Field(min_length=2, max_length=100)
    correo: str = Field(min_length=5, max_length=150, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    telefono: str = Field(min_length=8, max_length=25)
    estado: EstadoProfesor = "Activo"

    @field_validator("cedula", "nombre", "especialidad", "correo", "telefono", mode="before")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value

    @field_validator("correo")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()

    @field_validator("telefono")
    @classmethod
    def normalize_telefono(cls, value: str) -> str:
        return normalize_phone(value)

    @model_validator(mode="after")
    def normalize_identification(self):
        self.cedula = normalize_cedula(self.cedula, self.tipo_cedula)
        return self


class ProfesorCreate(ProfesorBase):
    pass


class ProfesorUpdate(ProfesorBase):
    pass


class Profesor(ProfesorBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    qr_value: str


class ProfesorList(BaseModel):
    items: list[Profesor]
    total: int
    page: int
    page_size: int
    total_pages: int


class LoginRequest(BaseModel):
    tipo_cedula: TipoCedula | None = None
    cedula: str = Field(min_length=5, max_length=30)
    password: str = Field(min_length=8, max_length=128)

    @model_validator(mode="after")
    def normalize_login_identification(self):
        self.cedula = normalize_cedula(self.cedula, self.tipo_cedula)
        return self


class AuthUser(BaseModel):
    id: int
    cedula: str
    nombre: str
    rol: Literal["docente", "directora", "ti"]
    must_change_password: bool = False


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=12, max_length=128)


class CuentaDocenteStatus(BaseModel):
    existe: bool
    activa: bool = False
    cambio_password_pendiente: bool = False


class CuentaDocenteResult(CuentaDocenteStatus):
    password_temporal: str | None = None
