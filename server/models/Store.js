const mongoose = require("mongoose");
const { Schema } = mongoose;

const storeSchema = new Schema({
  name: { type: String, required: true, minlength: 20, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true },
  address: { type: String, maxlength: 400 },
  owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

module.exports = mongoose.model("Store", storeSchema);
