// Modules
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Database connection (tododb)
const db = require('./db/db');

// REST API routes
const controller = require('./controller/controller');

const PORT = process.env.PORT || 3000;

// Express application
const app = express();

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check
app.get('/api', (req, res) => {
  res.json({ status: 'ok', database: db.readyState === 1 ? 'connected' : 'disconnected' });
});

app.use('/api', controller);

// Unknown route
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

// Errors (invalid JSON, validation, database...)
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

// Node.js server
app.listen(PORT, () => {
  console.log(`todo-services listening on http://localhost:${PORT}`);
});
