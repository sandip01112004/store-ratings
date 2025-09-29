require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/User");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const exists = await User.findOne({ email: "admin@example.com" });
  if (exists) {
    console.log("Admin already exists");
    process.exit(0);
  }
  const hashed = await bcrypt.hash("Admin@1234", parseInt(process.env.BCRYPT_SALT_ROUNDS || "10"));
  const admin = await User.create({
    name: "System Administrator AdminUser", // ≥20 chars
    email: "admin@example.com",
    password: hashed,
    address: "Admin HQ",
    role: "ADMIN"
  });
  console.log("Admin created:", admin.email);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
