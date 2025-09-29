const mongoose = require("mongoose");
const { Schema } = mongoose;

const ratingSchema = new Schema({
  store: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: true });

ratingSchema.index({ store: 1, user: 1 }, { unique: true }); // one rating per user per store

module.exports = mongoose.model("Rating", ratingSchema);
