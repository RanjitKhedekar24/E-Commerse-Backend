const express = require("express");
const formidable = require("express-formidable");
const {
  createProductController,
  getAllProductsController,
  getProductPhotoController,
  getSingleProductContriller,
  deleteProductController,
  updateProductController,
  filterProductController,
  searchProductController,
} = require("../Controllars/ProductController.js");
const { requireSignin, isAdmin } = require("../middlewares/authMiddlewares");

const router = express.Router();

router.post(
  "/create-product",
  
  formidable(), 
  createProductController
);
router.get("/all-product", getAllProductsController);
router.get("/single-product/:slug", getSingleProductContriller);
router.get("/product-photo/:pid", getProductPhotoController);
router.delete("/delete-product/:pid", deleteProductController);
router.put(
  "/update-product/:pid",
  
  formidable(),  
  updateProductController
);

router.post("/filter-product", filterProductController);
router.get("/search-product/:key", searchProductController);

module.exports = router;
