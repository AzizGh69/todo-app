const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);

// Schema of the "todos" collection
const todoSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    done: { type: Boolean, default: false },
    creation_date: { type: Date, default: Date.now },
    end_date: { type: Date },
  },
  {
    collection: 'todos',
    versionKey: false,
    toJSON: {
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  },
);

// id: auto-incremented number (1, 2, 3...) stored in the "counters" collection
todoSchema.plugin(AutoIncrement, { id: 'todo_seq', inc_field: 'id' });

module.exports = mongoose.model('Todo', todoSchema);
