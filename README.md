# Full-Stack Personal Portfolio

A complete, runnable portfolio site: a vanilla HTML/CSS/JS frontend backed by
an Express REST API, with project and skill data stored in MongoDB (and an
automatic in-memory fallback so it runs with **zero setup**).

```
portfolio/
├── backend/          Express API (Node.js)
│   ├── config/db.js       MongoDB connection
│   ├── data/               Data-access layer (Mongo or in-memory)
│   ├── models/             Mongoose schemas: Project, Skill, Message
│   ├── routes/              /api/projects, /api/skills, /api/contact
│   ├── middleware/
│   ├── seed.js               One-time script to seed a real MongoDB
│   └── server.js
└── frontend/          Static site (no build step)
    ├── index.html
    ├── css/style.css
    └── js/main.js
```

## 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env     # edit if you want to point at a real MongoDB
npm start                # http://localhost:5000
```

**You do not need MongoDB installed to try this out.** If `MONGODB_URI` is
missing or unreachable, the server automatically falls back to a seeded
in-memory data store, logging a warning and continuing to serve requests.
Data just won't persist across restarts in that mode.

To use a real database:

1. Install MongoDB locally, or create a free cluster on MongoDB Atlas.
2. Put the connection string in `backend/.env` as `MONGODB_URI`.
3. Run `npm run seed` once to populate starter projects/skills.
4. `npm start`.

Check it's alive: `GET http://localhost:5000/api/health` returns
`{ "status": "ok", "dataStore": "mongodb" | "in-memory" }`.

### API reference

| Method | Route                | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/api/projects`       | List projects (`?category=`, `?featured=true`) |
| GET    | `/api/projects/:id`   | Get one project (by id or slug)      |
| POST   | `/api/projects`       | Create a project                     |
| PUT    | `/api/projects/:id`   | Update a project                     |
| DELETE | `/api/projects/:id`   | Delete a project                     |
| GET    | `/api/skills`         | List skills (`?category=`)           |
| POST   | `/api/skills`         | Create a skill                       |
| PUT    | `/api/skills/:id`     | Update a skill                       |
| DELETE | `/api/skills/:id`     | Delete a skill                       |
| POST   | `/api/contact`        | Submit the contact form (rate-limited) |
| GET    | `/api/contact`        | List received messages               |
| GET    | `/api/health`         | Health check + active data store     |

## 2. Run the frontend

The frontend is plain static files — no build tool required.

```bash
cd frontend
npx serve .        # or: python3 -m http.server 3000
```

Open the printed URL in your browser. It calls the API at
`http://localhost:5000/api` by default. To point it elsewhere (e.g. a
deployed backend), set this before `main.js` loads:

```html
<script>window.PORTFOLIO_API_BASE = 'https://your-api.example.com/api';</script>
<script src="js/main.js"></script>
```

Also update `CLIENT_ORIGIN` in `backend/.env` to include wherever the
frontend is served from, so CORS allows it.

## 3. Customize your content

- Edit `backend/data/memoryStore.js` (no DB) or run `backend/seed.js`
  (real MongoDB) to change the starter projects and skills.
- Or just use the API: `POST /api/projects` and `POST /api/skills` with a
  JSON body, from `curl`, Postman, or a small admin script.
- Copy, contact email, and section labels live directly in
  `frontend/index.html`.

## 4. Swapping the database (PostgreSQL / MySQL)

Data access is isolated behind `backend/data/index.js`, which exposes the
same `list / get / create / update / remove` shape regardless of backend.
To use PostgreSQL or MySQL instead of MongoDB:

1. Add `sequelize` (or `pg` / `mysql2` directly) to `package.json`.
2. Rewrite `models/Project.js` and `models/Skill.js` as Sequelize models.
3. Replace the `mongoAdapter()` in `data/index.js` with a Sequelize-backed
   adapter exposing the same five methods.

Nothing in `routes/` or the frontend needs to change, since they only ever
talk to `data.projects()` / `data.skills()` / `data.messages()`.

## 5. Deploying

- **Backend**: any Node host (Render, Railway, Fly.io, a VPS). Set
  `MONGODB_URI`, `PORT`, and `CLIENT_ORIGIN` as environment variables.
- **Frontend**: any static host (Netlify, Vercel, GitHub Pages, S3). Just
  set `window.PORTFOLIO_API_BASE` to your deployed backend's URL.

## Tech stack

- **Frontend**: HTML5, CSS3 (no framework, no build step), vanilla JS (`fetch`)
- **Backend**: Node.js, Express.js, express-rate-limit, CORS
- **Database**: MongoDB via Mongoose, with an in-memory fallback for
  zero-setup local development
