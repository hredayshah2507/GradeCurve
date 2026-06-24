const mongoose = require("mongoose");

const gradeRangeSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      unique: true,
    },
    AA: { type: Number, required: true },
    AB: { type: Number, required: true },
    BB: { type: Number, required: true },
    BC: { type: Number, required: true },
    CC: { type: Number, required: true },
    CD: { type: Number, required: true },
    DD: { type: Number, required: true },
  },
  { timestamps: true }
);

gradeRangeSchema.pre("save", function (next) {
  if (
    this.AA > this.AB &&
    this.AB > this.BB &&
    this.BB > this.BC &&
    this.BC > this.CC &&
    this.CC > this.CD &&
    this.CD > this.DD &&
    this.DD >= 0
  ) {
    next();
  } else {
    next(new Error("Grade cutoffs must be in strictly descending order: AA > AB > BB > BC > CC > CD > DD >= 0"));
  }
});

module.exports = mongoose.model("GradeRange", gradeRangeSchema);
