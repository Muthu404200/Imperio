import "./load-env";
import dbConnect from "../lib/mongodb";
import { Admin } from "../models";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("=== Imperio Admin Account Seeding ===");
  
  await dbConnect();

  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const existingAdmin = await Admin.findOne({ role: "admin" });
  
  if (existingAdmin) {
    console.log(`An admin account already exists in the database: ${existingAdmin.username}`);
    process.exit(0);
  }

  console.log(`No administrator found. Seeding new admin: ${adminUsername}...`);
  
  // Hash the password with a work factor of 12
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const newAdmin = await Admin.create({
    username: adminUsername.toLowerCase().trim(),
    password: hashedPassword,
    role: "admin",
  });

  console.log("\nAdmin user seeded successfully!");
  console.log(`- Username: ${newAdmin.username}`);
  console.log(`- Password: ${adminPassword} (Use these credentials on /admin/login)`);
  console.log("\nIMPORTANT: Update ADMIN_EMAIL and ADMIN_PASSWORD in your .env.local file to change these credentials.");
  
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding execution failed:", err);
  process.exit(1);
});
