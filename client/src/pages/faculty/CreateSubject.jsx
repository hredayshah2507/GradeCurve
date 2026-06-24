import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function CreateSubject() {
  const [form, setForm] = useState({
    subjectName: "",
    semester: "",
    division: "",
    academicYear: "",
    taNote: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/subjects", form);
      navigate(`/faculty/subject/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create subject");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Create Subject</h1>
        <p className="text-dark-300 mt-1">Set up a new subject for grading</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-dark-800/50 backdrop-blur-sm border border-dark-600/50 rounded-2xl p-8 space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="subjectName" className="block text-sm font-medium text-dark-200 mb-2">Subject Name</label>
          <input
            id="subjectName"
            name="subjectName"
            type="text"
            value={form.subjectName}
            onChange={handleChange}
            required
            placeholder="e.g., Data Structures & Algorithms"
            className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="semester" className="block text-sm font-medium text-dark-200 mb-2">Semester</label>
            <input
              id="semester"
              name="semester"
              type="text"
              value={form.semester}
              onChange={handleChange}
              required
              placeholder="e.g., 4"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>
          <div>
            <label htmlFor="division" className="block text-sm font-medium text-dark-200 mb-2">Division</label>
            <input
              id="division"
              name="division"
              type="text"
              value={form.division}
              onChange={handleChange}
              required
              placeholder="e.g., A"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>
          <div>
            <label htmlFor="academicYear" className="block text-sm font-medium text-dark-200 mb-2">Academic Year</label>
            <input
              id="academicYear"
              name="academicYear"
              type="text"
              value={form.academicYear}
              onChange={handleChange}
              required
              placeholder="e.g., 2025-26"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="taNote" className="block text-sm font-medium text-dark-200 mb-2">TA Breakdown Note</label>
          <textarea
            id="taNote"
            name="taNote"
            value={form.taNote}
            onChange={handleChange}
            rows={3}
            placeholder="e.g., Assignment: 5, Quiz: 10, Attendance: 5"
            className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all resize-none"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/faculty")}
            className="px-6 py-3 rounded-xl bg-dark-600 text-dark-200 font-medium text-sm hover:bg-dark-500 hover:text-white transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-semibold transition-all hover:opacity-90 hover:shadow-lg hover:shadow-accent-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Subject"}
          </button>
        </div>
      </form>
    </div>
  );
}
