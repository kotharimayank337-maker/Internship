require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { connectDB } = require('./config/db');
const data = require('./data');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const projectRoutes = require('./routes/projects');
const skillRoutes = require('./routes/skills');
const contactRoutes = require('./routes/contact');

const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || '*')
  .split(',')
  .map((s) => s.trim());

async function start() {
  const isMongoConnected = await connectDB();
  data.configure(isMongoConnected);

  const app = express();

  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    })
  );
  app.use(express.json({ limit: '100kb' }));

  // Basic abuse protection for the public contact form.
  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: 'Too many messages sent — please try again later.' },
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', dataStore: data.backendInUse() });
  });

  app.use('/api/projects', projectRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/contact', contactLimiter, contactRoutes);

  app.use(notFound);
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`[server] Portfolio API running on http://localhost:${PORT}`);
    console.log(`[server] Data store: ${data.backendInUse()}`);
  });
}

start().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
