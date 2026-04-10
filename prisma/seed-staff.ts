/**
 * Seed script to create initial staff accounts.
 *
 * Usage:
 *   npx ts-node prisma/seed-staff.ts
 *
 * Edit the `staffToCreate` array below with real credentials before running.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const staffToCreate = [
  {
    name: "Dylan",
    email: process.env.ADMIN_EMAIL || "admin@example.com",
    password: process.env.ADMIN_PASSWORD || "changeme123",
    role: "admin",
  },
  // Add more staff members here:
  // {
  //   name: "Name",
  //   email: "name@black42.com",
  //   password: "their-password",
  //   role: "staff",
  // },
];

async function main() {
  for (const staff of staffToCreate) {
    const existing = await prisma.staff.findUnique({
      where: { email: staff.email.toLowerCase() },
    });

    if (existing) {
      console.log(`  ⏭  ${staff.email} already exists — skipping`);
      continue;
    }

    const hashed = await bcrypt.hash(staff.password, 10);

    await prisma.staff.create({
      data: {
        name: staff.name,
        email: staff.email.toLowerCase(),
        password: hashed,
        role: staff.role,
      },
    });

    console.log(`  ✓  Created ${staff.role}: ${staff.email}`);
  }

  console.log("\nDone.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
