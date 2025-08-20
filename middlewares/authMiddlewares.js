const jwt = require("jsonwebtoken");
const authModel = require("../model/authModel");
const requireSignin = (req, res, next) => {
  try {
    const token = req.headers.authorization
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized Access" });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    const user = await authModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "1") {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized Access" });
    } else {
      next();
    }
  } catch (error) {
    console.error("Admin Check Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during authorization",
    });
  }
};
module.exports = { requireSignin, isAdmin };
