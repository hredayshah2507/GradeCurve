const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    midsem: {
      type: Number,
      default: 0,
      min: 0,
      max: 30,
    },
    endsem: {
      type: Number,
      default: 0,
      min: 0,
      max: 50,
    },
    ta: {
      type: Number,
      default: 0,
      min: 0,
      max: 20,
    },
    total: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

marksSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

module.exports = mongoose.model("Marks", marksSchema);
