import os
from urllib.parse import urlparse

import pytest

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "")
if not TEST_DATABASE_URL:
    pytest.skip("TEST_DATABASE_URL no configurada", allow_module_level=True)

database_name = urlparse(TEST_DATABASE_URL).path.removeprefix("/")
if not database_name.endswith("_test"):
    raise RuntimeError("TEST_DATABASE_URL debe apuntar a una base cuyo nombre termine en _test")

os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["SEED_DEVELOPMENT_USERS"] = "true"
os.environ["DEV_DIRECTORA_PASSWORD"] = "DirectoraTest2026!"
os.environ["DEV_TI_PASSWORD"] = "SoporteTest2026!"

from fastapi.testclient import TestClient  # noqa: E402

from app.database import get_connection, initialize_database  # noqa: E402
from app.main import app  # noqa: E402


def setup_function() -> None:
    initialize_database()
    with get_connection() as connection:
        connection.execute("TRUNCATE TABLE usuarios, profesores RESTART IDENTITY CASCADE")


def login_as_directora(client: TestClient) -> None:
    response = client.post(
        "/api/auth/login",
        json={"cedula": "1-0000-0001", "password": "DirectoraTest2026!"},
    )
    assert response.status_code == 200
    assert response.json()["rol"] == "directora"


def create_profesor(client: TestClient, cedula: str = "1-1234-5678") -> dict:
    response = client.post(
        "/api/profesores",
        json={
            "cedula": cedula,
            "nombre": "María López Vargas",
            "especialidad": "Matemáticas",
            "correo": f"{cedula.replace('-', '')}@escuela.cr",
            "telefono": "8888-9999",
            "estado": "Activo",
        },
    )
    assert response.status_code == 201
    return response.json()


def test_profesores_crud() -> None:
    with TestClient(app) as client:
        login_as_directora(client)
        profesor = create_profesor(client)
        profesor_id = profesor["id"]
        listing = client.get("/api/profesores", params={"search": "López"})
        assert listing.status_code == 200
        assert listing.json()["total"] == 1

        profesor["especialidad"] = "Ciencias"
        profesor.pop("id")
        profesor.pop("qr_value")
        updated = client.put(f"/api/profesores/{profesor_id}", json=profesor)
        assert updated.status_code == 200
        assert updated.json()["especialidad"] == "Ciencias"
        assert client.patch(f"/api/profesores/{profesor_id}/estado").json()["estado"] == "Inactivo"
        assert client.delete(f"/api/profesores/{profesor_id}").status_code == 204


def test_docente_account_and_profile() -> None:
    with TestClient(app) as client:
        login_as_directora(client)
        profesor = create_profesor(client, "2-2222-2222")
        account = client.post(f"/api/profesores/{profesor['id']}/cuenta")
        temporary_password = account.json()["password_temporal"]
        client.post("/api/auth/logout")
        login = client.post(
            "/api/auth/login",
            json={"cedula": profesor["cedula"], "password": temporary_password},
        )
        assert login.status_code == 200
        changed = client.post(
            "/api/auth/change-password",
            json={"current_password": temporary_password, "new_password": "NuevaClave2026!"},
        )
        assert changed.status_code == 200
        profile = client.get("/api/profesores/me")
        assert profile.status_code == 200
        assert profile.json()["qr_value"].startswith("SPDE:PROFESOR:")


def test_requires_authentication() -> None:
    with TestClient(app) as client:
        assert client.get("/api/profesores").status_code == 401
