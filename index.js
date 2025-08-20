const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./Config/db.js");
const cors = require("cors");
const authRoutes = require("./Routes/authRoutes.js");
const CategoryRoutes = require("./Routes/CategoryRoutes.js");
const ProductRoutes = require("./Routes/ProductRoutes.js");

dotenv.config();
const app = express();
const port = process.env.PORT;

connectDB();
app.use(express.json());
app.use(cors());

app.use("/auth", authRoutes);
app.use("/category", CategoryRoutes);
app.use("/product", ProductRoutes);

app.listen(port, () => {
  console.log(
    ` Server is running on port `.green.bold +
      `http://localhost:${port} `.blue.bold
  );
});
