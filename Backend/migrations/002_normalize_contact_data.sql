BEGIN;

ALTER TABLE profesores
    ADD COLUMN IF NOT EXISTS tipo_cedula VARCHAR(12) NOT NULL DEFAULT 'nacional';

UPDATE profesores
SET cedula = substring(regexp_replace(cedula, '\D', '', 'g') FROM 1 FOR 1)
    || '-' || substring(regexp_replace(cedula, '\D', '', 'g') FROM 2 FOR 4)
    || '-' || substring(regexp_replace(cedula, '\D', '', 'g') FROM 6 FOR 4)
WHERE tipo_cedula = 'nacional'
  AND length(regexp_replace(cedula, '\D', '', 'g')) = 9;

UPDATE usuarios
SET cedula = substring(regexp_replace(cedula, '\D', '', 'g') FROM 1 FOR 1)
    || '-' || substring(regexp_replace(cedula, '\D', '', 'g') FROM 2 FOR 4)
    || '-' || substring(regexp_replace(cedula, '\D', '', 'g') FROM 6 FOR 4)
WHERE length(regexp_replace(cedula, '\D', '', 'g')) = 9;

UPDATE profesores
SET telefono = substring(regexp_replace(telefono, '\D', '', 'g') FROM 1 FOR 4)
    || '-' || substring(regexp_replace(telefono, '\D', '', 'g') FROM 5 FOR 4)
WHERE length(regexp_replace(telefono, '\D', '', 'g')) = 8;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'profesores_tipo_cedula_valido'
    ) THEN
        ALTER TABLE profesores ADD CONSTRAINT profesores_tipo_cedula_valido
            CHECK (tipo_cedula IN ('nacional', 'dimex', 'pasaporte'));
    END IF;
END;
$$;

COMMIT;
