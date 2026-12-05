-- Ryhmien elokuvalistat ja niiden arvioinnit.
-- Voidaan ajaa olemassa olevaan kantaan, valmiit taulut ohitetaan.

BEGIN;

CREATE TABLE IF NOT EXISTS group_movie_lists (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT group_movie_lists_name_not_blank CHECK (length(btrim(name)) > 0)
);

CREATE TABLE IF NOT EXISTS group_movie_list_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    list_id INTEGER NOT NULL REFERENCES group_movie_lists(id) ON DELETE CASCADE,
    movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE RESTRICT,
    added_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT group_movie_list_items_list_movie_unique UNIQUE (list_id, movie_id)
);

CREATE TABLE IF NOT EXISTS group_movie_list_ratings (
    item_id INTEGER NOT NULL REFERENCES group_movie_list_items(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (item_id, user_id)
);

COMMIT;
