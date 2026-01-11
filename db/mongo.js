const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rag_db';

async function connectMongoose() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGO_URI);
  }
  return mongoose;
}

module.exports = { mongoose, connectMongoose };
