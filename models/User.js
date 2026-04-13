const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  faceDescriptor: [Number]
});

module.exports = mongoose.model("User", userSchema);