import { pool } from './db.js'

const isGroupMember = async (groupId, userId) => {
  const result = await pool.query(
    'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
    [groupId, userId]
  )
  return result.rows.length > 0
}

// Ryhmän keskustelu: tekstiviestit ja jaetut elokuvat yhdessä listassa, uusin ensin.
// Yhdistettiin viestien sekä postien haku, koska olisi vaikea ahakea ne erikseen ja sitten leikata ne
// Kummallakin osalla oma LIMIT, jotta indeksit riittävät eikä koko taulua käydä läpi.
//Lisäksi lähetetään kyselyyn mukana myös viimeisin normaali message ja viimeisin post että tiedetään hakea seuraavaksi vanhempia
const getTimeline = async (groupId, limit, beforeMessage, beforePost) => {
  const result = await pool.query(
    `(SELECT 'message' AS type, m.id, m.user_id, u.username, m.created_at,
             m.content, NULL::integer AS tmdb_id, NULL::text AS comment
      FROM group_messages m
      JOIN users u ON u.id = m.user_id
      WHERE m.group_id = $1 AND ($3::int IS NULL OR m.id < $3)
      ORDER BY m.id DESC
      LIMIT $2)
     UNION ALL
     (SELECT 'movie', p.id, p.user_id, u.username, p.created_at,
             NULL, mv.tmdb_id,
             (SELECT c.content FROM group_comments c
              WHERE c.post_id = p.id AND c.user_id = p.user_id
              ORDER BY c.created_at, c.id LIMIT 1)
      FROM group_posts p
      JOIN users u ON u.id = p.user_id
      JOIN movies mv ON mv.id = p.movie_id
      WHERE p.group_id = $1 AND ($4::int IS NULL OR p.id < $4)
      ORDER BY p.id DESC
      LIMIT $2)
     ORDER BY created_at DESC, type, id DESC
     LIMIT $2`,
    [groupId, limit, beforeMessage, beforePost]
  )
  return result.rows
}

const addMessage = async (groupId, userId, content) => {
  const result = await pool.query(
    'INSERT INTO group_messages (group_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
    [groupId, userId, content]
  )
  return result.rows[0]
}

// Tallentaa elokuvan movies-tauluun (jos sitä ei vielä ole), jakaa sen ryhmään
// ja tallentaa jakajan viestin (comment, voi olla null) jaon kommentiksi.
// Yksi lause, joten kaikki onnistuvat tai mikään ei.
const addMoviePost = async (groupId, userId, tmdbId, comment) => {
  const result = await pool.query(
    `WITH movie AS (
             INSERT INTO movies (tmdb_id)
             VALUES ($3)
             ON CONFLICT (tmdb_id) DO UPDATE SET tmdb_id = EXCLUDED.tmdb_id
             RETURNING id
         ),
         post AS (
             INSERT INTO group_posts (group_id, user_id, movie_id)
             SELECT $1, $2, movie.id FROM movie
             RETURNING id, user_id, created_at
         ),
         post_comment AS (
             INSERT INTO group_comments (post_id, user_id, content)
             SELECT post.id, $2, $4::text FROM post
             WHERE $4::text IS NOT NULL
             RETURNING content
         )
         SELECT post.id, post.user_id, post.created_at,
                (SELECT content FROM post_comment) AS comment
         FROM post`,
    [groupId, userId, tmdbId, comment]
  )
  return result.rows[0]
}

export { isGroupMember, getTimeline, addMessage, addMoviePost }
