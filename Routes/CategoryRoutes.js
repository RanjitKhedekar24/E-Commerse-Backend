const express = require("express");
const {
  createCategory,
  getAllCategories,
  getSingleCategory,
  UpdateCategory,
  DeleteCategory,
} = require("../Controllars/categoryController"); // fix path
const { requireSignin, isAdmin } = require("../middlewares/authMiddlewares");
const router = express.Router();

router.post("/create-category", requireSignin, isAdmin, createCategory);
router.get("/all-category", getAllCategories);
router.get("/:slug", getSingleCategory);
router.put("/update-category/:id", requireSignin, isAdmin, UpdateCategory);
router.delete("/delete-category/:id", requireSignin, isAdmin,DeleteCategory);

module.exports = router;
