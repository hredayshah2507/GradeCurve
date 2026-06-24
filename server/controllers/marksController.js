const multer = require("multer");
const csv = require("csv-parser");
const { Readable } = require("stream");
const Student = require("../models/Student");
const User = require("../models/User");
const Marks = require("../models/Marks");
const Subject = require("../models/Subject");
const { calculateStatistics } = require("../utils/statistics");

const storage = multer.memoryStorage();
const upload = multer({ storage });

const uploadStudentList = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a CSV file" });
    }

    const subjectId = req.params.subjectId;
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const results = [];
    const stream = Readable.from(req.file.buffer.toString());

    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", resolve)
        .on("error", reject);
    });

    let created = 0;
    let skipped = 0;

    for (const row of results) {
      const rollNo = (row.rollNo || row.RollNo || row.roll_no || row["Roll No"] || "").trim();
      const name = (row.name || row.Name || row["Student Name"] || "").trim();
      const email = (row.email || row.Email || "").trim().toLowerCase();

      if (!rollNo || !name || !email) {
        skipped++;
        continue;
      }

      let student = await Student.findOne({ email });
      if (!student) {
        student = await Student.create({ rollNo, name, email });
      }

      let userAccount = await User.findOne({ email });
      if (!userAccount) {
        await User.create({
          name,
          email,
          password: rollNo,
          role: "student",
        });
      }

      const existingMark = await Marks.findOne({ studentId: student._id, subjectId });
      if (!existingMark) {
        await Marks.create({ studentId: student._id, subjectId });
        created++;
      } else {
        skipped++;
      }
    }

    res.json({ message: `Uploaded successfully. Created: ${created}, Skipped: ${skipped}` });
  } catch (error) {
    res.status(500).json({ message: "Failed to upload student list", error: error.message });
  }
};

const uploadMarks = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a CSV file" });
    }

    const subjectId = req.params.subjectId;
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const results = [];
    const stream = Readable.from(req.file.buffer.toString());

    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", resolve)
        .on("error", reject);
    });

    let updated = 0;
    let errors = [];

    for (const row of results) {
      const rollNo = (row.rollNo || row.RollNo || row.roll_no || row["Roll No"] || "").trim();
      const midsem = parseFloat(row.midsem || row.MidSem || row["Mid Sem"] || 0);
      const endsem = parseFloat(row.endsem || row.EndSem || row["End Sem"] || 0);
      const ta = parseFloat(row.ta || row.TA || row["TA Marks"] || 0);

      if (!rollNo) {
        errors.push(`Missing roll number in row`);
        continue;
      }

      const student = await Student.findOne({ rollNo });
      if (!student) {
        errors.push(`Student with roll number ${rollNo} not found`);
        continue;
      }

      const total = midsem + endsem + ta;

      await Marks.findOneAndUpdate(
        { studentId: student._id, subjectId },
        { midsem, endsem, ta, total },
        { upsert: true, new: true }
      );

      updated++;
    }

    res.json({
      message: `Marks uploaded. Updated: ${updated}`,
      errors: errors.length ? errors : undefined,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to upload marks", error: error.message });
  }
};

const getSubjectMarks = async (req, res) => {
  try {
    const marks = await Marks.find({ subjectId: req.params.subjectId })
      .populate("studentId", "rollNo name email")
      .sort({ "studentId.rollNo": 1 });

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: "Failed to get marks", error: error.message });
  }
};

const getStudentMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.user.email });
    if (!student) {
      return res.status(404).json({ message: "Student record not found" });
    }

    const marks = await Marks.findOne({
      studentId: student._id,
      subjectId: req.params.subjectId,
    }).populate("studentId", "rollNo name email");

    if (!marks) {
      return res.status(404).json({ message: "Marks not found for this subject" });
    }

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: "Failed to get marks", error: error.message });
  }
};

const getSubjectStatistics = async (req, res) => {
  try {
    const marks = await Marks.find({ subjectId: req.params.subjectId });
    const totals = marks.map((m) => m.total);
    const stats = calculateStatistics(totals);

    const gradeCounts = {};
    marks.forEach((m) => {
      if (m.grade) {
        gradeCounts[m.grade] = (gradeCounts[m.grade] || 0) + 1;
      }
    });

    const passCount = marks.filter((m) => m.grade && m.grade !== "Fail").length;
    stats.passPercentage = marks.length ? Math.round((passCount / marks.length) * 100 * 100) / 100 : 0;

    res.json({ statistics: stats, gradeCounts, totalStudents: marks.length });
  } catch (error) {
    res.status(500).json({ message: "Failed to get statistics", error: error.message });
  }
};

module.exports = { upload, uploadStudentList, uploadMarks, getSubjectMarks, getStudentMarks, getSubjectStatistics };
