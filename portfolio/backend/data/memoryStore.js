/**
 * A tiny in-memory data store that mimics the subset of MongoDB/Mongoose
 * behaviour this app needs (list, get, create, update, remove).
 *
 * This lets the whole app run with zero setup — clone, `npm install`,
 * `npm start` — before a real database is ever configured. Nothing here
 * persists across restarts.
 */
const crypto = require('crypto');

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function createCollection(seedData = []) {
  let rows = seedData.map((row) => ({
    _id: makeId(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...row,
  }));

  return {
    async list(filter = {}) {
      const keys = Object.keys(filter);
      let result = rows;
      if (keys.length) {
        result = rows.filter((row) => keys.every((k) => row[k] === filter[k]));
      }
      return result.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    },
    async get(id) {
      return rows.find((row) => row._id === id) || null;
    },
    async getBySlug(slug) {
      return rows.find((row) => row.slug === slug) || null;
    },
    async create(data) {
      const row = { _id: makeId(), createdAt: new Date(), updatedAt: new Date(), ...data };
      rows.push(row);
      return row;
    },
    async update(id, data) {
      const idx = rows.findIndex((row) => row._id === id);
      if (idx === -1) return null;
      rows[idx] = { ...rows[idx], ...data, updatedAt: new Date() };
      return rows[idx];
    },
    async remove(id) {
      const before = rows.length;
      rows = rows.filter((row) => row._id !== id);
      return rows.length < before;
    },
  };
}

const projects = createCollection([
  {
    title: 'Realtime Kanban Board',
    slug: 'realtime-kanban-board',
    summary: 'Drag-and-drop task board with live multi-user sync.',
    description:
      'A Trello-style kanban board where every drag, edit, and comment syncs to all connected clients in real time via WebSockets. Includes optimistic UI updates and conflict resolution.',
    stack: ['React', 'Node.js', 'Socket.IO', 'PostgreSQL'],
    category: 'web',
    role: 'Full-stack developer',
    year: 2025,
    featured: true,
    liveUrl: '',
    repoUrl: '',
    image: '',
    order: 1,
  },
  {
    title: 'Recipe Nutrition Tracker',
    slug: 'recipe-nutrition-tracker',
    summary: 'Log meals and auto-calculate macros from a recipe API.',
    description:
      'A meal-logging app that pulls nutrition data from a public API, lets users save custom recipes, and charts daily macro trends over time.',
    stack: ['Vue', 'Express', 'MongoDB'],
    category: 'web',
    role: 'Full-stack developer',
    year: 2024,
    featured: true,
    liveUrl: '',
    repoUrl: '',
    image: '',
    order: 2,
  },
  {
    title: 'CLI Deployment Toolkit',
    slug: 'cli-deployment-toolkit',
    summary: 'A command-line tool that automates zero-downtime deploys.',
    description:
      'A small CLI written for internal use that wraps Docker, health checks, and rollback logic into a single `deploy` command.',
    stack: ['Node.js', 'Docker', 'Bash'],
    category: 'devops',
    role: 'Author & maintainer',
    year: 2024,
    featured: false,
    liveUrl: '',
    repoUrl: '',
    image: '',
    order: 3,
  },
]);

const skills = createCollection([
  { name: 'JavaScript / TypeScript', category: 'frontend', level: 5, order: 1 },
  { name: 'React', category: 'frontend', level: 5, order: 2 },
  { name: 'HTML & CSS', category: 'frontend', level: 5, order: 3 },
  { name: 'Node.js / Express', category: 'backend', level: 5, order: 4 },
  { name: 'Python / Django / Flask', category: 'backend', level: 4, order: 5 },
  { name: 'REST & GraphQL APIs', category: 'backend', level: 4, order: 6 },
  { name: 'MongoDB', category: 'database', level: 4, order: 7 },
  { name: 'PostgreSQL / MySQL', category: 'database', level: 4, order: 8 },
  { name: 'Docker', category: 'devops', level: 3, order: 9 },
  { name: 'Git & GitHub Actions', category: 'tools', level: 4, order: 10 },
]);

const messages = createCollection([]);

module.exports = { projects, skills, messages };
