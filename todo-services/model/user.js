const mongoose = require('mongoose');

// Schema of the "users" collection
const userSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    login: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    token: { type: String, required: true, unique: true },
  },
  {
    collection: 'users',
    versionKey: false,
    toJSON: {
      // never send the password or the Mongo _id to the client
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.password;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model('User', userSchema);
