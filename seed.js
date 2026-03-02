require("dotenv").config();
const bcrypt = require("bcrypt");
const { connectDB } = require("./config/db");
const User = require("./models/User");

async function run() {
  await connectDB(process.env.MONGO_URI);

  const email = (process.env.ADMIN_EMAIL || "admin@mail.com").toLowerCase();
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Admin exists:", existing.email);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ email, username, passwordHash, role: "admin" });

  console.log("Admin created:", email);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
