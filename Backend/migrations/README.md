# Migraciones PostgreSQL

Los archivos numerados se ejecutan en orden durante el arranque del backend.
También pueden ejecutarse desde el SQL Editor de Neon o mediante una conexión
directa. Son transaccionales e idempotentes.

No insertar contraseñas en texto plano. `usuarios.password_hash` recibe
exclusivamente hashes Argon2 generados por el backend.

Los roles admitidos son `directora`, `ti` y `docente`. El seed de desarrollo
crea únicamente `directora` y `ti` usando contraseñas del entorno; no existe un
INSERT SQL con contraseñas visibles.

El QR docente no se persiste: el backend genera un identificador firmado a
partir de `profesores.id`.
