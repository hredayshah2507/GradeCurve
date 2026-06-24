import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import FileUpload from "../../components/FileUpload";
import GradeSimulator from "../../components/GradeSimulator";
import StatsCard from "../../components/StatsCard";
import Histogram from "../../components/Histogram";
import GradeDistributionChart from "../../components/GradeDistributionChart";

const TABS = ["Students", "Marks", "Grade Simulator", "Analytics"];

const fmt = (v) => {
  if (v === undefined || v === null) return "—";
  const n = Number(v);
  if (isNaN(n)) return v;
  return Number.isInteger(n) ? n : parseFloat(n.toFixed(2));
};

export default function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [marks, setMarks] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [gradeCounts, setGradeCounts] = useState({});
  const [activeTab, setActiveTab] = useState("Students");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const fetchData = useCallback(async () => {
    try {
      const [subjectRes, marksRes, statsRes] = await Promise.all([
        api.get(`/subjects/${id}`),
        api.get(`/marks/${id}`),
        api.get(`/marks/${id}/statistics`),
      ]);
      setSubject(subjectRes.data);
      setMarks(marksRes.data);
      setStatistics(statsRes.data.statistics);
      setGradeCounts(statsRes.data.gradeCounts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStudentUpload = async (file) => {
    try {
      setUploading(true);
      setMessage({ type: "", text: "" });
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post(`/marks/${id}/students`, formData);
      setMessage({ type: "success", text: data.message });
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const handleMarksUpload = async (file) => {
    try {
      setUploading(true);
      setMessage({ type: "", text: "" });
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post(`/marks/${id}/upload`, formData);
      setMessage({ type: "success", text: data.message });
      if (data.errors?.length) {
        setMessage((prev) => ({ ...prev, text: prev.text + ` (${data.errors.length} errors)` }));
      }
      fetchData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const togglePublish = async () => {
    try {
      const { data } = await api.put(`/subjects/${id}/publish`);
      setSubject(data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!subject) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-dark-300">Subject not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <button onClick={() => navigate("/faculty")} className="text-dark-300 hover:text-white text-sm mb-2 inline-flex items-center gap-1 transition-colors">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-white">{subject.subjectName}</h1>
          <p className="text-dark-300 mt-1">
            Semester {subject.semester} • Division {subject.division} • {subject.academicYear}
          </p>
          {subject.taNote && (
            <p className="text-dark-400 text-sm mt-1">TA: {subject.taNote}</p>
          )}
        </div>
        <button
          onClick={togglePublish}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            subject.published
              ? "bg-success/15 text-success hover:bg-success/25 border border-success/20"
              : "bg-dark-600 text-dark-200 hover:bg-dark-500 hover:text-white border border-dark-500"
          }`}
        >
          {subject.published ? "✓ Published" : "Publish Results"}
        </button>
      </div>

      {message.text && (
        <div className={`mb-6 p-3 rounded-lg text-sm ${
          message.type === "success"
            ? "bg-success/10 border border-success/20 text-success"
            : "bg-danger/10 border border-danger/20 text-danger"
        }`}>
          {message.text}
        </div>
      )}

      <div className="flex gap-1 mb-6 bg-dark-800/50 p-1 rounded-xl border border-dark-600/50 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setMessage({ type: "", text: "" }); }}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab
                ? "bg-accent-primary/15 text-accent-secondary"
                : "text-dark-300 hover:text-white hover:bg-dark-600/50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Students" && (
        <div className="space-y-6">
          <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Upload Student List</h2>
            <p className="text-dark-300 text-sm mb-4">CSV columns: rollNo, name, email</p>
            <FileUpload onUpload={handleStudentUpload} label="Upload Student CSV" loading={uploading} />
          </div>

          {marks.length > 0 && (
            <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Enrolled Students ({marks.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-600">
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">#</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">Roll No</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">Name</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...marks]
                      .sort((a, b) => (a.studentId?.rollNo || "").localeCompare(b.studentId?.rollNo || "", undefined, { numeric: true }))
                      .map((m, i) => (
                      <tr key={m._id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                        <td className="py-3 px-4 text-dark-400 text-sm">{i + 1}</td>
                        <td className="py-3 px-4 text-white text-sm font-medium">{m.studentId?.rollNo}</td>
                        <td className="py-3 px-4 text-dark-100 text-sm">{m.studentId?.name}</td>
                        <td className="py-3 px-4 text-dark-300 text-sm">{m.studentId?.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "Marks" && (
        <div className="space-y-6">
          <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Upload Marks</h2>
            <p className="text-dark-300 text-sm mb-4">CSV columns: rollNo, midsem (30), endsem (50), ta (20)</p>
            <FileUpload onUpload={handleMarksUpload} label="Upload Marks CSV" loading={uploading} />
          </div>

          {marks.length > 0 && marks.some((m) => m.total > 0) && (
            <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Marks Table</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-dark-600">
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">Roll No</th>
                      <th className="text-left py-3 px-4 text-dark-300 text-sm font-medium">Name</th>
                      <th className="text-center py-3 px-4 text-dark-300 text-sm font-medium">Mid Sem (30)</th>
                      <th className="text-center py-3 px-4 text-dark-300 text-sm font-medium">End Sem (50)</th>
                      <th className="text-center py-3 px-4 text-dark-300 text-sm font-medium">TA (20)</th>
                      <th className="text-center py-3 px-4 text-dark-300 text-sm font-medium">Total (100)</th>
                      <th className="text-center py-3 px-4 text-dark-300 text-sm font-medium">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks
                      .filter((m) => m.total > 0)
                      .sort((a, b) => b.total - a.total)
                      .map((m) => (
                        <tr key={m._id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                          <td className="py-3 px-4 text-white text-sm font-medium">{m.studentId?.rollNo}</td>
                          <td className="py-3 px-4 text-dark-100 text-sm">{m.studentId?.name}</td>
                          <td className="py-3 px-4 text-center text-dark-100 text-sm">{fmt(m.midsem)}</td>
                          <td className="py-3 px-4 text-center text-dark-100 text-sm">{fmt(m.endsem)}</td>
                          <td className="py-3 px-4 text-center text-dark-100 text-sm">{fmt(m.ta)}</td>
                          <td className="py-3 px-4 text-center text-white text-sm font-semibold">{fmt(m.total)}</td>
                          <td className="py-3 px-4 text-center">
                            {m.grade ? (
                              <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-accent-primary/15 text-accent-secondary">
                                {m.grade}
                              </span>
                            ) : (
                              <span className="text-dark-400 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "Grade Simulator" && (
        <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
          <GradeSimulator subjectId={id} onGradesApplied={fetchData} />
        </div>
      )}

      {activeTab === "Analytics" && (
        <div className="space-y-6">
          {statistics && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <StatsCard label="Mean" value={fmt(statistics.mean)} icon="μ" />
                <StatsCard label="Median" value={fmt(statistics.median)} icon="M" />
                <StatsCard label="Mode" value={fmt(statistics.mode)} icon="⊕" />
                <StatsCard label="Std Dev" value={fmt(statistics.standardDeviation)} icon="σ" />
                <StatsCard label="Variance" value={fmt(statistics.variance)} icon="σ²" />
                <StatsCard label="Highest" value={fmt(statistics.highest)} icon="↑" />
                <StatsCard label="Lowest" value={fmt(statistics.lowest)} icon="↓" />
                <StatsCard label="Pass %" value={`${fmt(statistics.passPercentage)}%`} icon="✓" />
                <StatsCard label="Students" value={statistics.count} icon="#" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Marks Distribution</h3>
                  <Histogram marks={marks} />
                </div>
                <div className="bg-dark-800/50 border border-dark-600/50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Grade Distribution</h3>
                  <GradeDistributionChart distribution={gradeCounts} />
                </div>
              </div>
            </>
          )}

          {!statistics?.count && (
            <div className="text-center py-16 text-dark-300">
              Upload marks to see analytics
            </div>
          )}
        </div>
      )}
    </div>
  );
}
