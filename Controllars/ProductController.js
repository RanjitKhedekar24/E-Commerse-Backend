const Product = require("../model/ProductModel");
const slugify = require("slugify");
const fs = require("fs");
const path = require("path");
const ProductModel = require("../model/ProductModel");

const createProductController = async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.fields;
    const { photo } = req.files;

    // Validation
    if (!name || !description || !price || !quantity || !category) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Create new product
    const product = new Product({
      name,
      slug: slugify(name),
      description,
      price,
      quantity,
      category,
    });

    // Handle photo if uploaded
    if (photo) {
      if (photo.size > 100000000) {
        // 1MB limit
        return res.status(400).json({
          success: false,
          message: "Photo size should be less than 1MB",
        });
      }
      product.photo.data = fs.readFileSync(photo.path);
      product.photo.contentType = photo.type;
    }

    await product.save();

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({
      success: false,
      message: "Error while creating new product",
      error: error.message,
    });
  }
};
////////////////////////////////////////////////////

const getAllProductsController = async (req, res) => {
  try {
    const products = await Product.find({})
      .select("-photo") // exclude photo binary data
      .populate("category")
      .sort({ createdAt: -1 }); // latest first

    res.status(200).json({
      success: true,
      total: products.length,
      products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({
      success: false,
      message: "Error while fetching products",
      error: error.message,
    });
  }
};
////////////////////////////////////////////////////

const getSingleProductContriller = async (req, res) => {
  try {
    const product = await ProductModel.findOne({ slug: req.params.slug })
      .select("-photo")
      .populate("category");
    res.status(200).json({
      success: true,
      message: "Got Single Product",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error while fetching product photo",
      error: error.message,
    });
  }
};
////////////////////////////////////////////////////
const deleteProductController = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.pid).select(
      "-photo"
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      product,
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({
      success: false,
      message: "Error while deleting product",
      error: error.message,
    });
  }
};

////////////////////////////////////////////////////

// const getProductPhotoController = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.pid).select("photo");

//     if (!product || !product.photo?.path) {
//       return res.status(404).send("Photo not found");
//     }

//     res.set("Content-Type", product.photo.contentType || "image/jpeg");
//     return res.sendFile(path.resolve(product.photo.path));
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Error while fetching product photo",
//       error: error.message,
//     });
//   }
// };

const getProductPhotoController = async (req, res) => {
  try {
    const product = await Product.findById(req.params.pid).select("photo");
    
    if (!product || !product.photo.data) {
      return res.status(404).json({
        success: false,
        message: "Photo not found",
      });
    }

    res.set("Content-type", product.photo.contentType);
    return res.send(product.photo.data);
  } catch (error) {
    console.error("Error fetching product photo:", error);
    res.status(500).json({
      success: false,
      message: "Error while fetching product photo",
      error: error.message,
    });
  }
};
////////////////////////////////////////////////////

// const updateProductController = async (req, res) => {
//   try {
//     const { name, description, price, category, quantity } = req.fields;
//     const { photo } = req.files;

//     // Validation
//     if (!name || !description || !price || !category || !quantity) {
//       return res.status(400).send({ error: "All fields are required" });
//     }

//     const product = await productModel.findByIdAndUpdate(
//       req.params.pid,
//       { ...req.fields, slug: slugify(name) },
//       { new: true }
//     );

//     if (photo) {
//       product.photo.data = fs.readFileSync(photo.path);
//       product.photo.contentType = photo.type;
//     }

//     await product.save();
//     res.status(200).send({
//       success: true,
//       message: "Product updated successfully",
//       product,
//     });
//   } catch (error) {
//     res.status(500).send({
//       success: false,
//       message: "Error in updating product",
//       error,
//     });
//   }
// };

const updateProductController = async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.fields;
    const { photo } = req.files;

    // Find product
    let product = await Product.findById(req.params.pid);
    if (!product) {
      return res.status(404).send({ success: false, message: "Product not found" });
    }

    // Update fields
    if (name) {
      product.name = name;
      product.slug = slugify(name);
    }
    if (price !== undefined) product.price = price;
    if (quantity !== undefined) product.quantity = quantity;
    if (description) product.description = description;
    if (category) product.category = category;

    // Handle photo if uploaded
    if (photo) {
      if (photo.size > 1000000) {
        return res.status(400).json({ success: false, message: "Photo size should be < 1MB" });
      }
      product.photo.data = fs.readFileSync(photo.path);
      product.photo.contentType = photo.type;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating product",
      error: error.message,
    });
  }
};


////////////////////////////////////////////////////

const filterProductController = async (req, res) => {
  try {
    const { checked = [] } = req.body; // fallback to []
    const products = await ProductModel.find(
      checked.length ? { category: checked } : {}
    );
    res.status(200).send({ success: true, products });
  } catch (error) {
    console.error("Filter product error:", error); // full error in console
    res.status(500).send({
      success: false,
      message: "Error in filtering product",
      error: error.message, // readable error
      stack: error.stack, // optional, debugging only
    });
  }
};

////////////////////////////////////////////////////
// ✅ Search Products
const searchProductController = async (req, res) => {
  try {
    const result = await productModel
      .find({
        $or: [
          { name: { $regex: req.params.key, $options: "i" } },
          { description: { $regex: req.params.key, $options: "i" } },
        ],
      })
      .select("-photo");

    res.json(result);
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error in searching product",
      error,
    });
  }
};

module.exports = {
  createProductController,
  getAllProductsController,
  getProductPhotoController,
  getSingleProductContriller,
  deleteProductController,
  updateProductController,
  filterProductController,
  searchProductController,
};
