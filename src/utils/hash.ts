import bcrypt from "bcryptjs";

async function run() {
  const hash = await bcrypt.hash("Admin@123", 12);
  console.log(hash);
}

run();

