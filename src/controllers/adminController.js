const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");

const {
  generateUserId,
  generatePassword,
} = require("../utils/generateCredentials");

// New Super Admin function
const createSuperAdmin = async (req, res) => {
  try {
    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: "SUPER_ADMIN" },
    });

    if (existingSuperAdmin) {
      return res.status(400).json({
        success: false,
        message: "Super Admin already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, salt);

    const admin = await prisma.user.create({
      data: {
        userId: "SUPER001",
        name: "Super Admin",
        email: process.env.ADMIN_EMAIL,
        phone: "0000000000",
        password: hashedPassword,
        role: "SUPER_ADMIN",
        department: "Administration",
        isFirstLogin: false,
        profileCompleted: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Super Admin created successfully",
      user: admin,
    });
  } catch (error) {
    console.error("Error creating Super Admin:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating Super Admin",
      error: error.message,
    });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, phone, department ,role} = req.body;

    if (!name || !email || !phone || !department || !role) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and phone,role,department",
      });
    }
    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Phone No
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit phone number",
      });
    }

    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Generate short readable userId
    const userId = await generateUserId();
    const tempPassword = generatePassword();

    // password hashed here :
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);
    console.log(hashedPassword);

    // Prisma auto-generates UUID for `id`, we provide `userId`
    const user = await prisma.user.create({
      data: {
        userId, // Our custom short ID
        name,
        email,
        phone,
        department: department || "",
        password: hashedPassword,
        role: "USER",
        createdBy: req.user.id, // UUID string
      },
    });

    res.status(201).json({
      success: true,
      message: "User created successfully!",
      credentials: {
        userId: user.userId, // EMPX7K9P2 (easy to type!)
        tempPassword: tempPassword,
        email: user.email,
        name: user.name,
      },
      user: {
        id: user.id, // UUID (for internal use)
        userId: user.userId, // Short ID (for login)
        name: user.name,
        email: user.email,
        phone: user.phone,
        department: user.department,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating user",
      error: error.message,
    });
  }
};

const createAdmin = async (req, res) => {
  try {
    const { name, email, phone, department } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and phone",
      });
    }

    // Check if email is valid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email",
      });
    }

    const existingAdmin = await prisma.user.findUnique({ where: { email } });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin with this email already exists",
      });
    }

    const userId = `ADMIN${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
    const tempPassword = generatePassword();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    const admin = await prisma.user.create({
      data: {
        userId,
        name,
        email,
        phone,
        department: department || "Administration",
        password: hashedPassword,
        role: "ADMIN",
        createdBy: req.user.id, // Super Admin id
      },
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      credentials: { userId, tempPassword, email, name },
      admin,
    });
  } catch (error) {
    console.error("Error creating admin:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating admin",
      error: error.message,
    });
  }
};


module.exports = {
  createSuperAdmin,
  createAdmin,
  createUser,
  // ... other methods
};
