const GradeRange = require("../models/GradeRange");
const Marks = require("../models/Marks");
const Subject = require("../models/Subject");
const { assignGrade, validateCutoffs, calculateDistribution } = require("../utils/gradeCalculator");

const setGradeRanges = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { AA, AB, BB, BC, CC, CD, DD } = req.body;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const cutoffs = { AA, AB, BB, BC, CC, CD, DD };
    if (!validateCutoffs(cutoffs)) {
      return res.status(400).json({
        message: "Grade cutoffs must be in strictly descending order: AA > AB > BB > BC > CC > CD > DD >= 0",
      });
    }

    let gradeRange = await GradeRange.findOne({ subjectId });
    if (gradeRange) {
      gradeRange.AA = AA;
      gradeRange.AB = AB;
      gradeRange.BB = BB;
      gradeRange.BC = BC;
      gradeRange.CC = CC;
      gradeRange.CD = CD;
      gradeRange.DD = DD;
      await gradeRange.save();
    } else {
      gradeRange = await GradeRange.create({ subjectId, AA, AB, BB, BC, CC, CD, DD });
    }

    res.json(gradeRange);
  } catch (error) {
    res.status(500).json({ message: "Failed to set grade ranges", error: error.message });
  }
};

const getGradeRanges = async (req, res) => {
  try {
    const gradeRange = await GradeRange.findOne({ subjectId: req.params.subjectId });
    if (!gradeRange) {
      return res.json(null);
    }
    res.json(gradeRange);
  } catch (error) {
    res.status(500).json({ message: "Failed to get grade ranges", error: error.message });
  }
};

const simulateGrades = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { AA, AB, BB, BC, CC, CD, DD } = req.body;

    const cutoffs = { AA, AB, BB, BC, CC, CD, DD };
    if (!validateCutoffs(cutoffs)) {
      return res.status(400).json({
        message: "Grade cutoffs must be in strictly descending order",
      });
    }

    const marks = await Marks.find({ subjectId });
    const distribution = calculateDistribution(marks, cutoffs);

    const gradeList = marks.map((m) => ({
      studentId: m.studentId,
      total: m.total,
      grade: assignGrade(m.total, cutoffs),
    }));

    res.json({ distribution, gradeList, totalStudents: marks.length });
  } catch (error) {
    res.status(500).json({ message: "Failed to simulate grades", error: error.message });
  }
};

const applyGrades = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const gradeRange = await GradeRange.findOne({ subjectId });
    if (!gradeRange) {
      return res.status(400).json({ message: "Please set grade cutoffs first" });
    }

    const cutoffs = {
      AA: gradeRange.AA,
      AB: gradeRange.AB,
      BB: gradeRange.BB,
      BC: gradeRange.BC,
      CC: gradeRange.CC,
      CD: gradeRange.CD,
      DD: gradeRange.DD,
    };

    const marks = await Marks.find({ subjectId });

    for (const mark of marks) {
      mark.grade = assignGrade(mark.total, cutoffs);
      await mark.save();
    }

    const distribution = calculateDistribution(marks, cutoffs);

    res.json({
      message: `Grades applied to ${marks.length} students`,
      distribution,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to apply grades", error: error.message });
  }
};

module.exports = { setGradeRanges, getGradeRanges, simulateGrades, applyGrades };
