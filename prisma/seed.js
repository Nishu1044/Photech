const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");
require('dotenv').config(); // Load environment variables

const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

// Helper to hash passwords
const generatePasswordHash = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

async function main() {
  console.log("Seeding database...");

  // ✅ Create Super Admin
  let superAdmin = await prisma.user.findUnique({ where: { email: SUPER_ADMIN_EMAIL } });
  if (!superAdmin) {
    const hashedPassword = await generatePasswordHash(SUPER_ADMIN_PASSWORD);
    superAdmin = await prisma.user.create({
      data: {
        userId: "SUPERADMIN001",
        name: "Super Admin",
        email: SUPER_ADMIN_EMAIL,
        phone: "0000000000",
        password: hashedPassword,
        role: "SUPER_ADMIN",
        department: "Administration",
        isFirstLogin: false,
        profileCompleted: true,
      },
    });
    console.log("✅ Super Admin created:", superAdmin.email);
  } else {
    console.log("ℹ️ Super Admin already exists:", superAdmin.email);
  }

  // ✅ Create Admin
  let admin = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });
  if (!admin) {
    const hashedPassword = await generatePasswordHash(ADMIN_PASSWORD);
    admin = await prisma.user.create({
      data: {
        userId: "ADMIN001",
        name: "Admin User",
        email: ADMIN_EMAIL,
        phone: "1111111111",
        password: hashedPassword,
        role: "ADMIN",
        department: "Administration",
        createdBy: superAdmin.id,
        isFirstLogin: false,
        profileCompleted: true,
      },
    });
    console.log("✅ Admin created:", admin.email);
  } else {
    console.log("ℹ️ Admin already exists:", admin.email);
  }

  // ✅ Create Users
  const usersData = [
    { name: "User One", email: "user1@example.com", phone: "2222222222" },
    { name: "User Two", email: "user2@example.com", phone: "3333333333" },
  ];

  for (let u of usersData) {
    const existingUser = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existingUser) {
      const tempPassword = "User@123"; // Temporary password
      const hashedPassword = await generatePasswordHash(tempPassword);

      // 1️⃣ Create user with a temporary unique userId
      const user = await prisma.user.create({
        data: {
          userId: `EMP_TEMP_${Date.now()}`, // placeholder unique userId
          name: u.name,
          email: u.email,
          phone: u.phone,
          password: hashedPassword,
          role: "USER",
          department: "Sales",
          createdBy: admin.id,
        },
      });

      // 2️⃣ Update userId to sequential format: EMP0001, EMP0002, etc.
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { userId: `EMP${String(user.id).padStart(4, "0")}` },
      });

      console.log(`✅ User created: ${updatedUser.email} | userId: ${updatedUser.userId} | tempPassword: ${tempPassword}`);
    } else {
      console.log(`ℹ️ User already exists: ${existingUser.email}`);
    }
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
