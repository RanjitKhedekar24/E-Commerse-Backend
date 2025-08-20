const mongoose = require("mongoose");
const validate = require("validator");

let userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: validate.isEmail,
        message: "Please enter a valid email address.",
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      maxlength: 1024,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      validate: {
        validator: (value) => /^\d{10}$/.test(value),
        message: "Phone number must be exactly 10 digits.",
      },
    },
    answer: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (value) => /^[a-zA-Z]+$/.test(value),
        message: "Answer must contain only alphabetic characters.",
      },
    },
    role: {
      type: String,
      default: "0",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
