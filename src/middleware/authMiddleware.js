const jwt = require("jsonwebtoken");
const prisma = require("../../prisma/client");

// 1️⃣ Protect routes — verify JWT & attach user
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user info from DB
      req.user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          userId: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (!req.user) {
        return res.status(401).json({ success: false, message: "User not found" });
      }

      next(); // user is valid
    } catch (err) {
      console.error("Auth middleware error:", err);
      return res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  } else {
    return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
  }
};

// 2️⃣ Authorize roles — restrict access by role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.user.role}) not allowed to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
