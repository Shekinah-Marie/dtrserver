const mongoose = require("mongoose");

const dutySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Duty", dutySchema);