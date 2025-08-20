const express = require("express");
const jwt = require("jsonwebtoken");

const {
  createUserController,
  loginController,
  testController,
  forgotPasswordController,
  getAllUsersController,
  // UpdateUserController,
} = require("../Controllars/authController.js");

const { requireSignin, isAdmin } = require("../middlewares/authMiddlewares.js");

const router = express.Router();

router.post("/signUp", createUserController);

router.post("/signIn", loginController);
router.post("/forgotpass", forgotPasswordController);
router.get("/allusers", getAllUsersController);
router.get("/userauth", requireSignin, (req, res) => {
  res.status(200).send({ ok: true });
});
router.get("/adminauth", requireSignin, isAdmin, (req, res) => {
  res.status(200).send({ ok: true });
});
// router.patch("/profile", requireSignin, UpdateUserController);
router.get("/test", requireSignin, isAdmin, testController);

module.exports = router;
