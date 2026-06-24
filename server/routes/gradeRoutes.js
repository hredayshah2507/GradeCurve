const express = require("express");
const router = express.Router();
const { protect, facultyOnly } = require("../middleware/auth");
const { setGradeRanges, getGradeRanges, simulateGrades, applyGrades } = require("../controllers/gradeController");

router.post("/:subjectId", protect, facultyOnly, setGradeRanges);
router.get("/:subjectId", protect, getGradeRanges);
router.post("/:subjectId/simulate", protect, facultyOnly, simulateGrades);
router.post("/:subjectId/apply", protect, facultyOnly, applyGrades);

module.exports = router;
