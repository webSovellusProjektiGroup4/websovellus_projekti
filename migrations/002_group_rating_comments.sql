-- Ryhmälistojen arvioihin tekstikommentti ja muokkausaika.

BEGIN;

ALTER TABLE group_movie_list_ratings
    ADD COLUMN IF NOT EXISTS comment TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

COMMIT;
