const { hashPassword, comparePasswords } = require("../helper/authHelper.js");
const authModel = require("../model/authModel.js");
const validator = require("validator");
const jwt = require("jsonwebtoken");

const createUserController = async (req, res) => {
  try {
    const { name, email, password, address, phone, answer } = req.body;

    const requiredFields = [
      "name",
      "email",
      "password",
      "address",
      "phone",
      "answer",
    ];

    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          message: `Oops! The '${field}' field is required. Please fill it in.`,
        });
      }
    }

    if (password.length < 8 || password.length > 1024) {
      return res.status(400).json({
        success: false,
        message: "⚠️ Your password must be between 8 and 1024 characters long.",
      });
    }

    if (
      !validator.isStrongPassword(password, {
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
      })
    ) {
      return res.status(400).json({
        success: false,
        message:
          "🔐 Weak password! Please include at least one uppercase letter, one lowercase letter, one number, and one special character.",
      });
    }

    const existingUser = await authModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          "📧 This email is already registered. Try logging in or use a different email.",
      });
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await new authModel({
      name,
      email,
      password: hashedPassword,
      address,
      phone,
      answer,
    }).save();

    res.status(201).json({
      success: true,
      message: `🎉 Welcome aboard, ${name}! Your account has been created successfully.`,
      user: newUser,
    });
  } catch (error) {
    console.error("User creation error:", error);
    res.status(500).json({
      success: false,
      message: "🚫 Something went wrong on our end. Please try again later.",
    });
  }
};

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "⚠️ Please provide both email and password.",
      });
    }

    // ✅ Find user by email
    const user = await authModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "❌ User not found. Please check your email.",
      });
    }

    // ✅ Compare password
    const isMatch = await comparePasswords(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "❌ Incorrect password. Please try again.",
      });
    }

    // In authController.js login function:
    const token = jwt.sign(
      { id: user._id }, // Must use 'id' field name
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ Send response (DO NOT send password)
    res.status(200).json({
      success: true,
      message: "✅ You have successfully logged in!",
      user: {
        name: user.name,
        email: user.email,
        address: user.address,
        phone: user.phone,
        answer: user.answer,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("❌ User login error:".bgRed.white, error.message.red);
    res.status(500).json({
      success: false,
      message: "⚠️ Something went wrong. Please try again later.",
    });
  }
};

const testController = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Test route is working",
  });
};

const forgotPasswordController = async (req, res) => {
  try {
    const { email, answer, newPassword } = req.body;

    if (!email || !answer || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "⚠️ Please provide email, answer, and new password.",
      });
    }

    if (newPassword.length < 8 || newPassword.length > 1024) {
      return res.status(400).json({
        success: false,
        message: "⚠️ Password must be between 8 and 1024 characters long.",
      });
    }

    // Find user by email
    const user = await authModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "❌ User not found. Please check your email.",
      });
    }

    // Check if the answer matches
    if (user.answer !== answer) {
      return res.status(400).json({
        success: false,
        message: "❌ Incorrect answer to the security question.",
      });
    }

    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);
    // await authModel.findByIdAndUpdate(user._id, { password: hashedPassword });

    // Update user's password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "✅ Password has been reset successfully.",
    });
  } catch (error) {
    console.error("❌ Forgot password error:", error);
    res.status(500).json({
      success: false,
      message: "⚠️ Something went wrong. Please try again later.",
    });
  }
};

const getAllUsersController = async (req, res) => {
  try {
    let users = await authModel.find({});
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "⚠️ Something went wrong while fetching users.",
    });
  }
};

// const UpdateUserController = async (req, res) => {
//   try {
//     const { name, phone, address, answer } = req.body;
//     if (!name || !phone || !address || !answer) {
//       return res.status(400).json({
//         success: false,
//         message: "⚠️ All fields are required for profile update.",
//       });
//     }

//     const updatedUser = await authModel.findByIdAndUpdate(
//       req.user._id,
//       { name, phone, address, answer },
//       { new: true, runValidators: true }
//     ).select("-password");

//     res.json({ success: true, updatedUser });
//   } catch (error) {
//     console.error("Error updating profile:", error);
//     res.status(500).json({ success: false, message: "Error updating profile" });
//   }
// };

module.exports = {
  createUserController,
  loginController,
  testController,
  forgotPasswordController,
  getAllUsersController,
};
