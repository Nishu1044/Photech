const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");
require('dotenv').config(); // Load environment variables

const { SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD } = process.env;

// Helper to hash passwords
const generatePasswordHash = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

async function main() {
  console.log("Seeding database...");

  // ✅ Create Super Admin only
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
