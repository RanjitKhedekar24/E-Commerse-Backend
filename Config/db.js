const mongoose = require("mongoose");
const colors = require("colors");
let connectDB = async () => {
  try {
    let conn = await mongoose.connect(process.env.MONGO_URL);
    let dbname = conn.connection.name;
    console.log(
      ` MongoDB connected successfully to ${dbname} database... `.bgBlack.green.bold
    );
  } catch (error) {
    console.log("error connecting to MongoDB:".red.bold, error);
  }
};

module.exports = connectDB;
