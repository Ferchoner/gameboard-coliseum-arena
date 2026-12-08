-- Alta de Mareas 2.0.0 (anexo 0.4 del ADR-023), inactiva (ADR-018, Z8;
-- decisión del 2026-11-16 sobre el catálogo). El juego ya existe: solo se
-- añade la versión, sin tocar la 1.0.0 ni el estado del juego. Se activa
-- desde la administración después de desplegar el frontend que sabe
-- mostrarla: activar la versión y hacerla vigente. Entra sin ser la vigente,
-- porque la vigente tiene que estar activa (game_versions_current_is_active).
INSERT INTO "game_versions" ("id", "game_id", "version", "status", "is_current", "released_at", "created_at")
SELECT gen_random_uuid(), "games"."id", '2.0.0', 'INACTIVE', false, now(), now()
FROM "games"
WHERE "games"."slug" = 'tides'
ON CONFLICT DO NOTHING;
