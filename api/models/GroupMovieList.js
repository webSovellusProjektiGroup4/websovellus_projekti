import { pool } from './db.js'

const createGroupMovieList = async (groupId, userId, name) => {

  const result = await pool.query(
    `INSERT INTO group_movie_lists (group_id, created_by, name)

     -- Lisätään lista vain, jos käyttäjä kuuluu ryhmään.
     SELECT $1, $2, $3
     WHERE EXISTS (
       SELECT 1
       FROM group_members
       WHERE group_id = $1 AND user_id = $2
     )

     RETURNING id, group_id, created_by, name, created_at`,

    [groupId, userId, name]
  )

  return result.rows[0] ?? null

}

const getGroupMovieLists = async (groupId, userId) => {

  const result = await pool.query(
    `SELECT
       lists.id,
       lists.group_id,
       lists.created_by,
       lists.name,
       lists.created_at

     FROM group_movie_lists AS lists

     INNER JOIN group_members AS members
       ON members.group_id = lists.group_id

     -- Käyttäjän täytyy kuulua kyseiseen ryhmään.
     WHERE lists.group_id = $1
       AND members.user_id = $2

     ORDER BY lists.created_at DESC, lists.id DESC`,

    [groupId, userId]
  )

  return result.rows
}

const getGroupMovieListItems = async (groupId, listId, userId) => {

  const result = await pool.query(
    `SELECT
       items.id,
       items.movie_id,
       items.added_by,
       items.added_at,
       movies.tmdb_id,
       ROUND(AVG(ratings.rating), 1) AS average_rating,
       COUNT(ratings.rating)::int AS rating_count,
       MAX(ratings.rating) FILTER (WHERE ratings.user_id = $3) AS my_rating,
      MAX(ratings.comment) FILTER (WHERE ratings.user_id = $3) AS my_comment,
      COALESCE(
        json_agg(
          json_build_object(
            'username', raters.username,
            'rating', ratings.rating,
            'comment', ratings.comment,
            'updated_at', ratings.updated_at,
            'is_mine', ratings.user_id = $3
          ) ORDER BY ratings.updated_at DESC
        ) FILTER (WHERE ratings.comment IS NOT NULL),
        '[]'
      ) AS comments


     FROM group_movie_list_items AS items

     INNER JOIN movies
       ON movies.id = items.movie_id

     INNER JOIN group_movie_lists AS lists
       ON lists.id = items.list_id

     -- Tarkistetaan, että käyttäjä kuuluu ryhmään.
     INNER JOIN group_members AS members
       ON members.group_id = lists.group_id
      
      LEFT JOIN group_movie_list_ratings AS ratings ON ratings.item_id = items.id
      LEFT JOIN users AS raters ON raters.id = ratings.user_id


     WHERE lists.group_id = $1
       AND items.list_id = $2
       AND members.user_id = $3

     GROUP BY items.id, movies.tmdb_id
     ORDER BY items.added_at DESC, items.id DESC`,

    [groupId, listId, userId]
  )

  return result.rows
}

// Lisää tai päivittää käyttäjän arvion ryhmälistan elokuvalle.
const rateGroupMovieListItem = async (groupId, listId, itemId, userId, rating) => {

  // SELECT palauttaa rivin vain, jos elokuva on listalla ja käyttäjä on ryhmän jäsen.
  const result = await pool.query(
    `INSERT INTO group_movie_list_ratings (item_id, user_id, rating)
     SELECT items.id, $4, $5
     FROM group_movie_list_items AS items
     INNER JOIN group_movie_lists AS lists
       ON lists.id = items.list_id
     INNER JOIN group_members AS members
       ON members.group_id = lists.group_id
     WHERE lists.group_id = $1
       AND items.list_id = $2
       AND items.id = $3
       AND members.user_id = $4
     ON CONFLICT (item_id, user_id)
     DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()
     RETURNING item_id, rating, comment, updated_at`,

    [groupId, listId, itemId, userId, rating]
  )

  // null, jos elokuvaa ei löytynyt tai käyttäjä ei ole jäsen.
  return result.rows[0] ?? null
}

const commentGroupMovieListItem = async (groupId, listId, itemId, userId, comment) => {

  const result = await pool.query(
    `UPDATE group_movie_list_ratings AS ratings
     SET comment = $5, updated_at = NOW()
     WHERE ratings.item_id = $3
       AND ratings.user_id = $4
       AND EXISTS (
         SELECT 1
         FROM group_movie_list_items AS items
         INNER JOIN group_movie_lists AS lists
           ON lists.id = items.list_id
         INNER JOIN group_members AS members
           ON members.group_id = lists.group_id
         WHERE items.id = $3
           AND items.list_id = $2
           AND lists.group_id = $1
           AND members.user_id = $4
       )
     RETURNING item_id, rating, comment, updated_at`,

    [groupId, listId, itemId, userId, comment]
  )

  // null, jos tähtiarviota ei ole vielä annettu tai käyttäjä ei ole jäsen.
  return result.rows[0] ?? null
}

const addGroupMovieListItem = async (groupId, listId, userId, tmdbId) => {

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Tarkistetaan, että lista kuuluu ryhmään
    // ja käyttäjä on kyseisen ryhmän jäsen.
    const memberResult = await client.query(
      `SELECT lists.id
       FROM group_movie_lists AS lists
       JOIN group_members AS members
         ON members.group_id = lists.group_id
       WHERE lists.id = $1
         AND lists.group_id = $2
         AND members.user_id = $3`,
      [listId, groupId, userId]
    )

    if (memberResult.rows.length === 0) {
      await client.query('ROLLBACK')
      return null
    }

    // Lisätään TMDB-elokuva movies-tauluun,
    // jos sitä ei vielä löydy tietokannasta.
    const movieResult = await client.query(
      `INSERT INTO movies (tmdb_id)
       VALUES ($1)
       ON CONFLICT (tmdb_id)
       DO UPDATE SET tmdb_id = EXCLUDED.tmdb_id
       RETURNING id`,
      [tmdbId]
    )

    const movieId = movieResult.rows[0].id

    const result = await client.query(
      `INSERT INTO group_movie_list_items (list_id, movie_id, added_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (list_id, movie_id) DO NOTHING
       RETURNING id, list_id, movie_id, added_by, added_at`,
      [listId, movieId, userId]
    )

    await client.query('COMMIT')

    return result.rows[0] ?? null

  } catch (error) {

    await client.query('ROLLBACK')
    throw error

  } finally {

    client.release()
  }
}

// Vain ryhmän admin saa poistaa elokuvia.
const removeGroupMovieListItem = async (groupId, listId, itemId, userId) => {

  const result = await pool.query(
    `DELETE FROM group_movie_list_items AS items

     WHERE items.id = $3
       AND items.list_id = $2

       -- Tarkistetaan, että käyttäjä on ryhmän admin.
       AND EXISTS (
         SELECT 1
         FROM group_movie_lists AS lists
         JOIN group_members AS members
           ON members.group_id = lists.group_id

         WHERE lists.id = $2
           AND lists.group_id = $1
           AND members.user_id = $4
           AND members.role = 'admin'
       )

     RETURNING items.id`,

    [groupId, listId, itemId, userId]
  )

  return result.rows[0] ?? null
}

// Vain ryhmän admin saa poistaa listan.
const deleteGroupMovieList = async (groupId, listId, userId) => {

  const result = await pool.query(
    `DELETE FROM group_movie_lists AS lists

     WHERE lists.id = $2
       AND lists.group_id = $1

       -- Käyttäjän täytyy olla ryhmän ylläpitäjä.
       AND EXISTS (
         SELECT 1
         FROM group_members AS members
         WHERE members.group_id = $1
           AND members.user_id = $3
           AND members.role = 'admin'
       )

     RETURNING id`,

    [groupId, listId, userId]
  )

  return result.rows[0] ?? null
}

export { createGroupMovieList, getGroupMovieLists, getGroupMovieListItems, rateGroupMovieListItem, commentGroupMovieListItem, addGroupMovieListItem, removeGroupMovieListItem, deleteGroupMovieList }
