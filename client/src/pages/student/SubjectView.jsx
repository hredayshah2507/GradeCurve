import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import GradeDistributionChart from "../../components/GradeDistributionChart";

const GRADE_COLORS = {
  AA: "#00b894",
  AB: "#00cec9",
  BB: "#0984e3",
  BC: "#6c5ce7",
  CC: "#fdcb6e",
  CD: "#e17055",
  DD: "#d63031",
  Fail: "#636e72",
};

const GRADE_POINTS = { AA: 10, AB: 9, BB: 8, BC: 7, CC: 6, CD: 5, DD: 4, Fail: 0 };

const fmt = (v) => {
  if (v === undefined || v === null) return "—";
  const n = Number(v);
  if (isNaN(n)) return v;
  return Number.isInteger(n) ? n : parseFloat(n.toFixed(2));
};

export default function SubjectView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [marks, setMarks] = useState(null);
  const [gradeRanges, setGradeRanges] = useState(null);
  const [gradeCounts, setGradeCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subjectRes, marksRes, gradeRes, statsRes] = await Promise.all([
          api.get(`/subjects/${id}`),
          api.get(`/marks/${id}/mine`),
          api.get(`/grades/${id}`),
          api.get(`/marks/${id}/statistics`),
        ]);
        setSubject(subjectRes.data);
        setMarks(marksRes.data);
        setGradeRanges(gradeRes.data);
        setGradeCounts(statsRes.data.gradeCounts || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!subject) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-dark-300">Subject not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate("/student")} className="text-dark-300 hover:text-white text-sm mb-4 inline-flex items-center gap-1 transition-colors">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">{subject.subjectName}</h1>
        <p className="text-dark-300 mt-1">
          Semester {subject.semester} • Division {subject.division} • {subject.academicYear}
        </p>
        {subject.facultyId?.name && (
          <p className="text-dark-400 text-sm mt-1">Faculty: {subject.facultyId.name}</p>
        )}
      </div>

      {marks && (
        <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-6">Your Results</h2>

          <div className="flex flex-col sm:flex-row items-center gap-8">
            {marks.grade && (
              <div className="flex flex-col items-center">
                <div
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-lg"
                  style={{
                    backgroundColor: `${GRADE_COLORS[marks.grade]}20`,
                    color: GRADE_COLORS[marks.grade],
                    boxShadow: `0 0 30px ${GRADE_COLORS[marks.grade]}15`,
                  }}
                >
                  {marks.grade}
                </div>
                <p className="text-dark-300 text-sm mt-2">
                  Grade Points: {GRADE_POINTS[marks.grade]}
                </p>
              </div>
            )}

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
              <div className="text-center p-4 rounded-xl bg-dark-700/50 border border-dark-600/30">
                <p className="text-dark-400 text-xs font-medium mb-1">Mid Sem</p>
                <p className="text-2xl font-bold text-white">{fmt(marks.midsem)}</p>
                <p className="text-dark-400 text-xs">out of 30</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-dark-700/50 border border-dark-600/30">
                <p className="text-dark-400 text-xs font-medium mb-1">End Sem</p>
                <p className="text-2xl font-bold text-white">{fmt(marks.endsem)}</p>
                <p className="text-dark-400 text-xs">out of 50</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-dark-700/50 border border-dark-600/30">
                <p className="text-dark-400 text-xs font-medium mb-1">TA</p>
                <p className="text-2xl font-bold text-white">{fmt(marks.ta)}</p>
                <p className="text-dark-400 text-xs">out of 20</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-accent-primary/5 border border-accent-primary/20">
                <p className="text-accent-secondary text-xs font-medium mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{fmt(marks.total)}</p>
                <p className="text-dark-400 text-xs">out of 100</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {subject.taNote && (
        <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-3">TA Breakdown</h2>
          <p className="text-dark-200">{subject.taNote}</p>
        </div>
      )}

      {subject.published && gradeRanges && (
        <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Grade Cutoffs</h2>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {["AA", "AB", "BB", "BC", "CC", "CD", "DD"].map((grade) => (
              <div
                key={grade}
                className="text-center p-3 rounded-xl"
                style={{ backgroundColor: `${GRADE_COLORS[grade]}10`, border: `1px solid ${GRADE_COLORS[grade]}25` }}
              >
                <p className="text-xs font-bold mb-1" style={{ color: GRADE_COLORS[grade] }}>
                  {grade}
                </p>
                <p className="text-white font-bold text-lg">≥{gradeRanges[grade]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {subject.published && Object.keys(gradeCounts).length > 0 && (
        <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Class Grade Distribution</h2>
          <GradeDistributionChart distribution={gradeCounts} />
        </div>
      )}

      {!subject.published && (
        <div className="text-center py-12 rounded-2xl bg-dark-800/30 border border-dark-600/30">
          <p className="text-dark-300">Detailed results will be visible after the faculty publishes them</p>
        </div>
      )}
    </div>
  );
}
