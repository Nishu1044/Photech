// utils/generateCredentials.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const generateUserId = async () => {
  // 1. Get the last created user
  const lastUser = await prisma.user.findFirst({
    orderBy: { createdAt: "desc" },
    select: { userId: true },
  });

  let newIdNumber = 1; // default if no users exist

  if (lastUser && lastUser.userId) {
    // Extract numeric part from last userId
    const lastNumber = parseInt(lastUser.userId.replace("EMP", ""), 10);
    newIdNumber = lastNumber + 1;
  }

  // Pad with zeros for consistency (e.g., EMP0001)
  const newUserId = `EMP${String(newIdNumber).padStart(4, "0")}`;

  return newUserId;
};

// Random password generator (keep as-is)
const generatePassword = () => {
  return Math.random().toString(36).slice(-8); // 8-char temp password
};

module.exports = { generateUserId, generatePassword };
