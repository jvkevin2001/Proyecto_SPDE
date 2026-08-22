import os
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from psycopg import Connection, connect as psycopg_connect
from psycopg.rows import dict_row


def database_url() -> str:
    value = os.getenv("DATABASE_URL", "").strip()
    if not value:
        raise RuntimeError("DATABASE_URL no está configurada")
    return value


def connect() -> Connection:
    return psycopg_connect(database_url(), row_factory=dict_row)


@contextmanager
def get_connection() -> Iterator[Connection]:
    with connect() as connection:
        try:
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise


def initialize_database() -> None:
    migrations = sorted((Path(__file__).parents[1] / "migrations").glob("[0-9][0-9][0-9]_*.sql"))
    with get_connection() as connection:
        for migration in migrations:
            connection.execute(migration.read_text(encoding="utf-8"))


def check_database() -> None:
    with get_connection() as connection:
        connection.execute("SELECT 1").fetchone()
