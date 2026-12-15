const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Optional .env file (see .env.example)
const envFile = path.join(__dirname, '..', '.env');
if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tododb';

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(`Connected to MongoDB: ${mongoose.connection.name}`))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// Connection variable imported by server.js
const db = mongoose.connection;

module.exports = db;
