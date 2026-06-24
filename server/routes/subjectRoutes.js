const express = require("express");
const router = express.Router();
const { protect, facultyOnly, studentOnly } = require("../middleware/auth");
const {
  createSubject,
  getFacultySubjects,
  getSubjectById,
  togglePublish,
  getStudentSubjects,
} = require("../controllers/subjectController");

router.post("/", protect, facultyOnly, createSubject);
router.get("/faculty", protect, facultyOnly, getFacultySubjects);
router.get("/student", protect, studentOnly, getStudentSubjects);
router.get("/:id", protect, getSubjectById);
router.put("/:id/publish", protect, facultyOnly, togglePublish);

module.exports = router;
