const Subject = require("../models/Subject");
const Marks = require("../models/Marks");
const Student = require("../models/Student");

const createSubject = async (req, res) => {
  try {
    const { subjectName, semester, division, academicYear, taNote } = req.body;

    if (!subjectName || !semester || !division || !academicYear) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const subject = await Subject.create({
      subjectName,
      semester,
      division,
      academicYear,
      facultyId: req.user._id,
      taNote: taNote || "",
    });

    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: "Failed to create subject", error: error.message });
  }
};

const getFacultySubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ facultyId: req.user._id }).sort({ createdAt: -1 });

    const subjectsWithStats = await Promise.all(
      subjects.map(async (subject) => {
        const studentCount = await Marks.countDocuments({ subjectId: subject._id });
        return { ...subject.toObject(), studentCount };
      })
    );

    res.json(subjectsWithStats);
  } catch (error) {
    res.status(500).json({ message: "Failed to get subjects", error: error.message });
  }
};

const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id).populate("facultyId", "name email");

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: "Failed to get subject", error: error.message });
  }
};

const togglePublish = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    if (subject.facultyId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    subject.published = !subject.published;
    await subject.save();

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: "Failed to toggle publish", error: error.message });
  }
};

const getStudentSubjects = async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.user.email });
    if (!student) {
      return res.json([]);
    }

    const marks = await Marks.find({ studentId: student._id }).populate({
      path: "subjectId",
      populate: { path: "facultyId", select: "name" },
    });

    const subjects = marks
      .filter((m) => m.subjectId)
      .map((m) => ({
        ...m.subjectId.toObject(),
        grade: m.grade,
        total: m.total,
      }));

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: "Failed to get student subjects", error: error.message });
  }
};

module.exports = { createSubject, getFacultySubjects, getSubjectById, togglePublish, getStudentSubjects };
