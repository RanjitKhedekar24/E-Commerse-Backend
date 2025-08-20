const mongoose = require("mongoose");
const slugify = require("slugify"); // You'll need to install this package

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true, // Added trim for the name
    },
    slug: {
      type: String,
      lowercase: true,
      unique: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      // Corrected "quntity" to "quantity"
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: mongoose.ObjectId,
      ref: "category",
      required: true,
    },
    photo: {
      data: Buffer,
      contentType: String,
    },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Product", ProductSchema);
