const mongoose = require('mongoose');

/**
 * Attempts to connect to MongoDB using the MONGODB_URI env variable.
 * Resolves to `true` if connected, `false` if it could not connect
 * (in which case the server falls back to the in-memory data store
 * so the app is still usable without a database configured).
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('[db] No MONGODB_URI set — using in-memory data store instead.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`[db] Connected to MongoDB at ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn(`[db] Could not connect to MongoDB (${err.message}).`);
    console.warn('[db] Falling back to the in-memory data store. Data will reset on restart.');
    return false;
  }
}

module.exports = { connectDB };
