import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/database";

async function main() {
  const email = "pharma@medicare.in";
  const password = "pharma123";

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    console.log("Pharmacist account already exists.");
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const pharmacist = await prisma.user.create({
    data: {
      name: "MediCare Pharmacist",
      email,
      password: hashedPassword,
      phone: "9876500004",
      role: "PHARMACIST",
      isActive: true,
    },
  });

  console.log("Pharmacist account created:", pharmacist.email);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
