import express from 'express'
import cookieParser from 'cookie-parser'
import request from 'supertest'
import argon2 from 'argon2'
import jwt from 'jsonwebtoken'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/User.js', () => ({
  findUserByUsername: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn()
}))

import { findUserByUsername, findUserById, createUser } from '../../../api/models/User.js'
import authRouter from '../../../api/routes/authRouter.js'
import requireAuth from '../../../api/middleware/requireAuth.js'

process.env.JWT_TOKEN = 'testisalaisuus'

// Pieni Express-sovellus, joka on koottu samoin kuin api/app.js
const app = express()
app.use(cookieParser())
app.use(express.json())
app.use('/api/auth', authRouter)
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }))

const PASSWORD = 'salasana123'
let testUser

// Luodaan kerran oikea argon2-tiiviste, jota "tietokanta" palauttaa
beforeAll(async () => {
  testUser = { id: 1, username: 'testaaja', password_hash: await argon2.hash(PASSWORD) }
})

beforeEach(() => {
  vi.resetAllMocks()
})

// Luo tokenin samoilla asetuksilla kuin authService.createToken
const signToken = (payload, secret = process.env.JWT_TOKEN, expiresIn = '30m') =>
  jwt.sign(payload, secret, { expiresIn, algorithm: 'HS256', issuer: 'movie-app', audience: 'movie-app-web' })

describe('POST /api/auth/register', () => {
  it('luo käyttäjän ja palauttaa 201', async () => {
    findUserByUsername.mockResolvedValue(undefined)
    createUser.mockResolvedValue({ id: 2, username: 'uusi' })

    const response = await request(app)
      .post('/api/auth/register')
      .send({ username: 'uusi', password: PASSWORD })
      .expect(201)

    // Vastauksessa ei saa olla salasanaa tai sen tiivistettä
    expect(response.body).toEqual({ id: 2, username: 'uusi' })
  })

  it('tallentaa salasanan tiivisteenä, ei selväkielisenä', async () => {
    findUserByUsername.mockResolvedValue(undefined)
    createUser.mockResolvedValue({ id: 2, username: 'uusi' })

    await request(app).post('/api/auth/register').send({ username: 'uusi', password: PASSWORD })

    const savedHash = createUser.mock.calls[0][1]
    expect(savedHash).not.toBe(PASSWORD)
    expect(await argon2.verify(savedHash, PASSWORD)).toBe(true)
  })

  it('palauttaa 409, jos käyttäjätunnus on jo käytössä', async () => {
    findUserByUsername.mockResolvedValue(testUser)

    const response = await request(app)
      .post('/api/auth/register')
      .send({ username: 'testaaja', password: PASSWORD })
      .expect(409)

    expect(response.body.error).toBe('Käyttäjätunnus on jo käytössä')
    expect(createUser).not.toHaveBeenCalled()
  })

  // Virheellinen syöte hylätään ennen kuin tietokantaan kosketaan
  it.each([
    ['salasana puuttuu', { username: 'uusi' }, 'Käyttäjätunnus ja salasana vaaditaan'],
    ['käyttäjätunnus puuttuu', { password: PASSWORD }, 'Käyttäjätunnus ja salasana vaaditaan'],
    ['salasana ei ole merkkijono', { username: 'uusi', password: 12345678 }, 'Käyttäjätunnus ja salasana vaaditaan'],
    ['tyhjä salasana', { username: 'uusi', password: '' }, 'Salasanan pitää olla vähintään 8 merkkiä'],
    ['liian lyhyt salasana', { username: 'uusi', password: '1234567' }, 'Salasanan pitää olla vähintään 8 merkkiä'],
    ['tyhjä käyttäjätunnus', { username: '', password: PASSWORD }, 'Käyttäjätunnus ei voi olla tyhjä'],
    ['pelkkiä välilyöntejä', { username: '   ', password: PASSWORD }, 'Käyttäjätunnus ei voi olla tyhjä']
  ])('palauttaa 400, kun %s', async (_case, body, message) => {
    const response = await request(app).post('/api/auth/register').send(body).expect(400)

    expect(response.body.error).toBe(message)
    expect(findUserByUsername).not.toHaveBeenCalled()
    expect(createUser).not.toHaveBeenCalled()
  })

  it('hyväksyy tasan 8 merkin salasanan', async () => {
    findUserByUsername.mockResolvedValue(undefined)
    createUser.mockResolvedValue({ id: 2, username: 'uusi' })

    await request(app)
      .post('/api/auth/register')
      .send({ username: 'uusi', password: '12345678' })
      .expect(201)
  })

  it('poistaa käyttäjätunnuksen ympäriltä välilyönnit ennen tallennusta', async () => {
    findUserByUsername.mockResolvedValue(undefined)
    createUser.mockResolvedValue({ id: 2, username: 'matti' })

    await request(app)
      .post('/api/auth/register')
      .send({ username: '  matti  ', password: PASSWORD })
      .expect(201)

    expect(findUserByUsername).toHaveBeenCalledWith('matti')
    expect(createUser.mock.calls[0][0]).toBe('matti')
  })
})

describe('POST /api/auth/login', () => {
  it('kirjaa sisään oikealla salasanalla ja asettaa httpOnly-evästeen', async () => {
    findUserByUsername.mockResolvedValue(testUser)

    const response = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testaaja', password: PASSWORD })
      .expect(200)

    expect(response.body).toEqual({ user: { id: 1, username: 'testaaja' } })

    const cookie = response.headers['set-cookie'][0]
    expect(cookie).toMatch(/^auth=/)
    expect(cookie).toMatch(/HttpOnly/)
  })

  it('palauttaa 401 väärällä salasanalla', async () => {
    findUserByUsername.mockResolvedValue(testUser)

    const response = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testaaja', password: 'väärä' })
      .expect(401)

    expect(response.body.error).toBe('Väärä käyttäjätunnus tai salasana')
    expect(response.headers['set-cookie']).toBeUndefined()
  })

  it('palauttaa saman virheen tuntemattomalle käyttäjälle', async () => {
    // Sama viesti kuin väärällä salasanalla, ettei paljasteta mitkä tunnukset ovat olemassa
    findUserByUsername.mockResolvedValue(undefined)

    const response = await request(app)
      .post('/api/auth/login')
      .send({ username: 'eiole', password: PASSWORD })
      .expect(401)

    expect(response.body.error).toBe('Väärä käyttäjätunnus tai salasana')
  })

  it('poistaa käyttäjätunnuksen ympäriltä välilyönnit kuten rekisteröinti', async () => {
    findUserByUsername.mockResolvedValue(testUser)

    await request(app)
      .post('/api/auth/login')
      .send({ username: '  testaaja  ', password: PASSWORD })
      .expect(200)

    expect(findUserByUsername).toHaveBeenCalledWith('testaaja')
  })
})

describe('POST /api/auth/logout', () => {
  it('tyhjentää auth-evästeen', async () => {
    const response = await request(app).post('/api/auth/logout').expect(200)

    const cookie = response.headers['set-cookie'][0]
    expect(cookie).toMatch(/^auth=;/)
    expect(cookie).toMatch(/Expires=Thu, 01 Jan 1970/)
  })
})

describe('requireAuth (GET /api/auth/me)', () => {
  it('palauttaa 401 ilman evästettä', async () => {
    const response = await request(app).get('/api/auth/me').expect(401)
    expect(response.body.error).toBe('Kirjautuminen vaaditaan')
  })

  it('päästää läpi voimassa olevalla tokenilla', async () => {
    findUserById.mockResolvedValue({ id: 1, username: 'testaaja' })

    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `auth=${signToken({ sub: 1 })}`)
      .expect(200)

    expect(response.body).toEqual({ user: { id: 1, username: 'testaaja' } })
    expect(findUserById).toHaveBeenCalledWith(1)
  })

  it('hylkää väärällä salaisuudella allekirjoitetun tokenin', async () => {
    await request(app)
      .get('/api/auth/me')
      .set('Cookie', `auth=${signToken({ sub: 1 }, 'vaara-salaisuus')}`)
      .expect(401)

    expect(findUserById).not.toHaveBeenCalled()
  })

  it('hylkää vanhentuneen tokenin', async () => {
    await request(app)
      .get('/api/auth/me')
      .set('Cookie', `auth=${signToken({ sub: 1 }, undefined, '-1s')}`)
      .expect(401)
  })

  it('palauttaa 401, jos tokenin käyttäjää ei enää ole', async () => {
    findUserById.mockResolvedValue(undefined)

    const response = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `auth=${signToken({ sub: 99 })}`)
      .expect(401)

    expect(response.body.error).toBe('Käyttäjää ei löydy')
  })
})

describe('kokonainen kirjautumisketju', () => {
  it('kirjautumisesta saatu eväste kelpaa suojattuun reittiin', async () => {
    findUserByUsername.mockResolvedValue(testUser)
    findUserById.mockResolvedValue({ id: 1, username: 'testaaja' })

    const login = await request(app)
      .post('/api/auth/login')
      .send({ username: 'testaaja', password: PASSWORD })
      .expect(200)

    // Lähetetään sama eväste takaisin kuin selain tekisi
    const cookie = login.headers['set-cookie'][0].split(';')[0]

    const me = await request(app).get('/api/auth/me').set('Cookie', cookie).expect(200)
    expect(me.body.user.username).toBe('testaaja')
  })

  it('rekisteröinti ja automaattinen kirjautuminen onnistuvat, vaikka tunnuksessa on välilyöntejä', async () => {
    // Pieni "tietokanta" muistissa, jotta rekisteröinnin tallentama käyttäjä löytyy kirjautuessa
    const users = []
    createUser.mockImplementation(async (username, passwordHash) => {
      const user = { id: users.length + 1, username, password_hash: passwordHash }
      users.push(user)
      return { id: user.id, username }
    })
    findUserByUsername.mockImplementation(async (username) => users.find((u) => u.username === username))

    // RegisterPage lähettää saman syötteen sekä rekisteröintiin että kirjautumiseen
    const input = { username: ' matti ', password: PASSWORD }

    await request(app).post('/api/auth/register').send(input).expect(201)
    const login = await request(app).post('/api/auth/login').send(input).expect(200)

    expect(login.body.user.username).toBe('matti')
  })
})
