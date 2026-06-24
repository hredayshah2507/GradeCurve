import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const { data } = await api.get("/subjects/faculty");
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Welcome, {user.name}
          </h1>
          <p className="text-dark-300 mt-1">Manage your subjects and grades</p>
        </div>
        <Link
          to="/faculty/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-semibold text-sm hover:opacity-90 hover:shadow-lg hover:shadow-accent-glow transition-all"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Subject
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Total Subjects</p>
          <p className="text-3xl font-bold text-white mt-1">{subjects.length}</p>
        </div>
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Total Students</p>
          <p className="text-3xl font-bold text-white mt-1">
            {subjects.reduce((sum, s) => sum + (s.studentCount || 0), 0)}
          </p>
        </div>
        <div className="rounded-xl bg-dark-700/50 border border-dark-600/50 p-5">
          <p className="text-dark-300 text-sm">Published</p>
          <p className="text-3xl font-bold text-white mt-1">
            {subjects.filter((s) => s.published).length}
          </p>
        </div>
      </div>

      {subjects.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-dark-800/30 border border-dark-600/30">
          <div className="w-16 h-16 rounded-2xl bg-dark-700 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" className="text-dark-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No subjects yet</h3>
          <p className="text-dark-300 mb-6">Create your first subject to get started</p>
          <Link
            to="/faculty/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-primary/15 text-accent-secondary font-semibold text-sm hover:bg-accent-primary/25 transition-all"
          >
            Create Subject
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link
              key={subject._id}
              to={`/faculty/subject/${subject._id}`}
              className="group rounded-xl bg-dark-800/50 border border-dark-600/50 p-6 transition-all hover:border-accent-primary/30 hover:bg-dark-700/50 hover:shadow-lg hover:shadow-accent-glow/5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20 flex items-center justify-center text-accent-secondary text-sm font-bold">
                  {subject.subjectName?.charAt(0)}
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    subject.published
                      ? "bg-success/15 text-success"
                      : "bg-dark-600 text-dark-300"
                  }`}
                >
                  {subject.published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-accent-secondary transition-colors">
                {subject.subjectName}
              </h3>
              <p className="text-dark-300 text-sm">
                Sem {subject.semester} • Div {subject.division} • {subject.academicYear}
              </p>
              <div className="mt-4 pt-4 border-t border-dark-600/50 flex items-center justify-between">
                <span className="text-dark-400 text-sm">{subject.studentCount || 0} students</span>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-dark-400 group-hover:text-accent-secondary group-hover:translate-x-1 transition-all">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
