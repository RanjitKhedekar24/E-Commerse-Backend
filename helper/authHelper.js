const bcrypt = require("bcrypt");
const colors = require("colors"); // Make sure 'colors' is installed via npm

// Hash the password securely using bcrypt
const hashPassword = async (password) => {
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  } catch (error) {
    console.error("❌ Error hashing password:".bgRed.white, error.message.red);
    throw new Error("Hashing failed");
  }
};

// Compare plaintext password with hashed password
const comparePasswords = async (password, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    console.error("❌ Error comparing passwords:".bgRed.white, error.message.red);
    throw new Error("Comparison failed");
  }
};

module.exports = { hashPassword, comparePasswords };
