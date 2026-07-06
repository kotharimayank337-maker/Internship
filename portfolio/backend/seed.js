/**
 * Populates MongoDB with starter projects and skills.
 * Only useful when MONGODB_URI is set — the in-memory store seeds itself
 * automatically on every restart.
 *
 * Usage: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const Skill = require('./models/Skill');

const projects = [
  {
    title: 'Realtime Kanban Board',
    slug: 'realtime-kanban-board',
    summary: 'Drag-and-drop task board with live multi-user sync.',
    description:
      'A Trello-style kanban board where every drag, edit, and comment syncs to all connected clients in real time via WebSockets.',
    stack: ['React', 'Node.js', 'Socket.IO', 'PostgreSQL'],
    category: 'web',
    role: 'Full-stack developer',
    year: 2025,
    featured: true,
    order: 1,
  },
  {
    title: 'Recipe Nutrition Tracker',
    slug: 'recipe-nutrition-tracker',
    summary: 'Log meals and auto-calculate macros from a recipe API.',
    description:
      'A meal-logging app that pulls nutrition data from a public API and charts daily macro trends over time.',
    stack: ['Vue', 'Express', 'MongoDB'],
    category: 'web',
    role: 'Full-stack developer',
    year: 2024,
    featured: true,
    order: 2,
  },
  {
    title: 'CLI Deployment Toolkit',
    slug: 'cli-deployment-toolkit',
    summary: 'A command-line tool that automates zero-downtime deploys.',
    description: 'Wraps Docker, health checks, and rollback logic into a single `deploy` command.',
    stack: ['Node.js', 'Docker', 'Bash'],
    category: 'devops',
    role: 'Author & maintainer',
    year: 2024,
    featured: false,
    order: 3,
  },
];

const skills = [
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
];

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set — nothing to seed. Set it in your .env file first.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected. Clearing existing projects & skills...');

  await Project.deleteMany({});
  await Skill.deleteMany({});

  await Project.insertMany(projects);
  await Skill.insertMany(skills);

  console.log(`Seeded ${projects.length} projects and ${skills.length} skills.`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
