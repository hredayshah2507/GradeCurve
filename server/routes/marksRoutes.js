const express = require("express");
const router = express.Router();
const { protect, facultyOnly, studentOnly } = require("../middleware/auth");
const {
  upload,
  uploadStudentList,
  uploadMarks,
  getSubjectMarks,
  getStudentMarks,
  getSubjectStatistics,
} = require("../controllers/marksController");

router.post("/:subjectId/students", protect, facultyOnly, upload.single("file"), uploadStudentList);
router.post("/:subjectId/upload", protect, facultyOnly, upload.single("file"), uploadMarks);
router.get("/:subjectId", protect, facultyOnly, getSubjectMarks);
router.get("/:subjectId/mine", protect, studentOnly, getStudentMarks);
router.get("/:subjectId/statistics", protect, getSubjectStatistics);

module.exports = router;
