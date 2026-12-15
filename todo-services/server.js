// Modules
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const PORT = process.env.PORT || 3000;

// Express application
const app = express();

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check
app.get('/api', (req, res) => {
  res.json({ status: 'ok' });
});

// Node.js server
app.listen(PORT, () => {
  console.log(`todo-services listening on http://localhost:${PORT}`);
});
