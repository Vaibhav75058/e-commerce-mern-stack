const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`⚠️ MongoDB Connection Error: ${error.message}`);
    console.error(`Please update your MONGO_URI in server/.env file with a valid MongoDB Atlas connection string or local MongoDB instance.`);
  }
};

module.exports = connectDB;