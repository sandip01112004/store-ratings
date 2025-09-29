const mongoose = require("mongoose");
const { Schema } = mongoose;

const roles = ["ADMIN", "USER", "OWNER"];

const userSchema = new Schema({
  name: { type: String, required: true, minlength: 20, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }, // hashed
  address: { type: String, maxlength: 400 },
  role: { type: String, enum: roles, default: "USER" },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
