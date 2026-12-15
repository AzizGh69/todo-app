// Fills tododb with the sample todos and users: npm run seed
// Warning: empties the "todos" and "users" collections first.
const db = require('../db/db');
const Todo = require('../model/todo');
const User = require('../model/user');
const todos = require('./todos.json');
const users = require('./users.json');

async function seed() {
  await db.asPromise();

  await Todo.deleteMany({});
  await User.deleteMany({});
  // restart the auto-increment at 1
  await db.collection('counters').deleteMany({ id: 'todo_seq' });

  // one by one so that each todo gets the next id
  for (const todo of todos) {
    await Todo.create(todo);
  }
  await User.insertMany(users);

  console.log(`Seeded ${await Todo.countDocuments()} todos and ${await User.countDocuments()} users`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => db.close());
