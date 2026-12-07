import { pool } from './db.js'

// Luo ryhmälle uuden elokuvalistan.
// Parametrit:
// groupId = ryhmän tunniste
// userId = kirjautuneen käyttäjän tunniste
// name = uuden listan nimi
const createGroupMovieList = async (groupId, userId, name) => {

  // Lähetetään SQL-komento PostgreSQL-tietokantaan.
  const result = await pool.query(
    `INSERT INTO group_movie_lists (group_id, created_by, name)

     -- Lisätään lista vain, jos käyttäjä kuuluu ryhmään.
     SELECT $1, $2, $3
     WHERE EXISTS (
       SELECT 1
       FROM group_members
       WHERE group_id = $1 AND user_id = $2
     )

     -- Palautetaan juuri luodun listan tiedot.
     RETURNING id, group_id, created_by, name, created_at`,

    // Nämä arvot sijoitetaan SQL:n $1, $2 ja $3 -kohtiin.
    [groupId, userId, name]
  )

  // Palautetaan luotu lista tai null, jos listaa ei luotu.
  return result.rows[0] ?? null

}

const getGroupMovieLists = async (groupId, userId) => {

  // Haetaan tietokannasta ryhmään kuuluvat listat.
  const result = await pool.query(
    `SELECT
       lists.id,
       lists.group_id,
       lists.created_by,
       lists.name,
       lists.created_at

     FROM group_movie_lists AS lists

     -- Yhdistetään listat ryhmän jäsenyystietoihin.
     INNER JOIN group_members AS members
       ON members.group_id = lists.group_id

     -- Käyttäjän täytyy kuulua kyseiseen ryhmään.
     WHERE lists.group_id = $1
       AND members.user_id = $2

     -- Uusimmat listat ensimmäisenä.
     ORDER BY lists.created_at DESC, lists.id DESC`,

    [groupId, userId]
  )

  // Palautetaan löydetyt listat taulukkona.
  return result.rows
}

const getGroupMovieListItems = async (groupId, listId, userId) => {

  // Haetaan listan elokuvat tietokannasta.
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

     -- Yhdistetään listan elokuvat movies-tauluun.
     INNER JOIN movies
       ON movies.id = items.movie_id

     -- Yhdistetään listat elokuvalistoihin.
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
     -- Uusimmat lisäykset ensimmäisenä.
     ORDER BY items.added_at DESC, items.id DESC`,

    [groupId, listId, userId]
  )

  // Palautetaan listan elokuvat taulukkona.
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

// Päivittää käyttäjän olemassa olevan arvion kommentin.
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

// Lisää olemassa olevan elokuvan ryhmän elokuvalistalle.

// Lisää TMDB-elokuvan ryhmän elokuvalistalle.
const addGroupMovieListItem = async (groupId, listId, userId, tmdbId) => {

  // Otetaan tietokantayhteys.
  const client = await pool.connect()

  try {
    // Aloitetaan tietokantatapahtuma.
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

    // Jos käyttäjällä ei ole oikeutta, keskeytetään.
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

    // Saadaan elokuvan oman tietokannan tunniste.
    const movieId = movieResult.rows[0].id

    // Lisätään elokuva ryhmän listalle.
    const result = await client.query(
      `INSERT INTO group_movie_list_items (list_id, movie_id, added_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (list_id, movie_id) DO NOTHING
       RETURNING id, list_id, movie_id, added_by, added_at`,
      [listId, movieId, userId]
    )

    // Vahvistetaan tietokantamuutokset.
    await client.query('COMMIT')

    // Palautetaan lisätty elokuva tai null.
    return result.rows[0] ?? null

  } catch (error) {

    // Perutaan keskeneräiset muutokset virhetilanteessa.
    await client.query('ROLLBACK')
    throw error

  } finally {

    // Vapautetaan tietokantayhteys.
    client.release()
  }
}

// Poistaa elokuvan ryhmän elokuvalistalta.
// Vain ryhmän admin saa poistaa elokuvia.
const removeGroupMovieListItem = async (groupId, listId, itemId, userId) => {

  const result = await pool.query(
    `DELETE FROM group_movie_list_items AS items

     -- Poistetaan vain oikeaan ryhmään kuuluvalta listalta.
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

     -- Palautetaan poistetun elokuvan rivin tunniste.
     RETURNING items.id`,

    [groupId, listId, itemId, userId]
  )

  // Jos mitään ei poistettu, palautetaan null.
  return result.rows[0] ?? null
}

// Poistaa kokonaisen ryhmän elokuvalistan.
// Vain ryhmän admin saa poistaa listan.
const deleteGroupMovieList = async (groupId, listId, userId) => {

  // Lähetetään poistokomento PostgreSQL-tietokantaan.
  const result = await pool.query(
    `DELETE FROM group_movie_lists AS lists

     -- Poistetaan vain oikeaan ryhmään kuuluva lista.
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

     -- Palautetaan poistetun listan tunniste.
     RETURNING id`,

    [groupId, listId, userId]
  )

  // Palautetaan poistettu lista tai null, jos poisto ei onnistunut.
  return result.rows[0] ?? null
}

// Mahdollistetaan funktion käyttäminen muissa tiedostoissa.
export { createGroupMovieList, getGroupMovieLists, getGroupMovieListItems, rateGroupMovieListItem, commentGroupMovieListItem, addGroupMovieListItem, removeGroupMovieListItem, deleteGroupMovieList }
