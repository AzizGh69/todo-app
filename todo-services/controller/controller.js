const express = require('express');
const Todo = require('../model/todo');
const User = require('../model/user');

const router = express.Router();

// Fields a client is allowed to set on a todo
const TODO_FIELDS = ['name', 'description', 'done', 'end_date'];

function pickTodoFields(body) {
  const data = {};
  for (const field of TODO_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
}

// Reads :id as a number, answers 400 if it is not one
function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: 'id must be a number' });
    return null;
  }
  return id;
}

/* ---------- Authentication ---------- */

// POST /api/login  { login, password }  ->  { id, login, token }
router.post('/login', async (req, res) => {
  const { login, password } = req.body ?? {};
  if (!login || !password) {
    return res.status(400).json({ message: 'login and password are required' });
  }
  const user = await User.findOne({ login: String(login).toLowerCase().trim(), password });
  if (!user) {
    return res.status(401).json({ message: 'Incorrect login or password' });
  }
  res.json(user); // toJSON removes the password
});

// POST /api/login/guest  ->  the guest account, for a quick visit without a password
const GUEST_LOGIN = 'guest@todo.app';

router.post('/login/guest', async (req, res) => {
  const guest = await User.findOne({ login: GUEST_LOGIN });
  if (!guest) {
    return res.status(503).json({ message: 'Guest access is not available (run npm run seed)' });
  }
  res.json(guest);
});

// Every /api/todos route needs the header  Authorization: Bearer <token>
async function requireToken(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token || !(await User.exists({ token }))) {
    return res.status(401).json({ message: 'Missing or invalid token' });
  }
  next();
}

router.use('/todos', requireToken);

/* ---------- Todos CRUD ---------- */

// GET /api/todos  ->  list of todos
router.get('/todos', async (req, res) => {
  const todos = await Todo.find().sort({ id: 1 });
  res.json(todos);
});

// GET /api/todos/:id  ->  one todo
router.get('/todos/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const todo = await Todo.findOne({ id });
  if (!todo) {
    return res.status(404).json({ message: `Todo ${id} not found` });
  }
  res.json(todo);
});

// POST /api/todos  ->  new todo (id given by the auto-increment)
router.post('/todos', async (req, res) => {
  const todo = await Todo.create(pickTodoFields(req.body ?? {}));
  res.status(201).json(todo);
});

// PUT /api/todos/:id  ->  updated todo
router.put('/todos/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const todo = await Todo.findOneAndUpdate({ id }, pickTodoFields(req.body ?? {}), {
    new: true,
    runValidators: true,
  });
  if (!todo) {
    return res.status(404).json({ message: `Todo ${id} not found` });
  }
  res.json(todo);
});

// DELETE /api/todos/:id  ->  deleted todo
router.delete('/todos/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const todo = await Todo.findOneAndDelete({ id });
  if (!todo) {
    return res.status(404).json({ message: `Todo ${id} not found` });
  }
  res.json(todo);
});

module.exports = router;
