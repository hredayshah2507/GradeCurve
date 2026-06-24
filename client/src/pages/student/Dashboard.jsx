import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";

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

export default function StudentDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get("/subjects/student");
        setSubjects(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Welcome, {user.name}</h1>
        <p className="text-dark-300 mt-1">View your subjects and grades</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Enrolled Subjects</p>
          <p className="text-3xl font-bold text-white mt-1">{subjects.length}</p>
        </div>
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Results Published</p>
          <p className="text-3xl font-bold text-white mt-1">{subjects.filter((s) => s.published).length}</p>
        </div>
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Average Grade Points</p>
          <p className="text-3xl font-bold text-white mt-1">
            {(() => {
              const gradePoints = { AA: 10, AB: 9, BB: 8, BC: 7, CC: 6, CD: 5, DD: 4, Fail: 0 };
              const graded = subjects.filter((s) => s.grade && s.published);
              if (!graded.length) return "—";
              const avg = graded.reduce((sum, s) => sum + (gradePoints[s.grade] || 0), 0) / graded.length;
              return Math.round(avg * 100) / 100;
            })()}
          </p>
        </div>
      </div>

      {subjects.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-dark-800/30 border border-dark-600/30">
          <div className="w-16 h-16 rounded-2xl bg-dark-700 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" className="text-dark-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No subjects yet</h3>
          <p className="text-dark-300">You'll see subjects here once your faculty enrolls you</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link
              key={subject._id}
              to={`/student/subject/${subject._id}`}
              className="group rounded-xl bg-dark-800/50 border border-dark-600/50 p-6 transition-all hover:border-accent-primary/30 hover:bg-dark-700/50 hover:shadow-lg hover:shadow-accent-glow/5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20 flex items-center justify-center text-accent-secondary text-sm font-bold">
                  {subject.subjectName?.charAt(0)}
                </div>
                {subject.published && subject.grade ? (
                  <span
                    className="px-3 py-1 rounded-full text-sm font-bold"
                    style={{ backgroundColor: `${GRADE_COLORS[subject.grade]}20`, color: GRADE_COLORS[subject.grade] }}
                  >
                    {subject.grade}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-dark-600 text-dark-300">
                    {subject.published ? "Published" : "Pending"}
                  </span>
                )}
              </div>
              <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-accent-secondary transition-colors">
                {subject.subjectName}
              </h3>
              <p className="text-dark-300 text-sm">
                Sem {subject.semester} • Div {subject.division} • {subject.academicYear}
              </p>
              {subject.published && subject.total !== undefined && (
                <div className="mt-4 pt-4 border-t border-dark-600/50">
                  <p className="text-dark-400 text-sm">Total: <span className="text-white font-semibold">{subject.total}/100</span></p>
                </div>
              )}
              {!subject.published && (
                <div className="mt-4 pt-4 border-t border-dark-600/50">
                  <p className="text-dark-400 text-sm">Results not yet published</p>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
