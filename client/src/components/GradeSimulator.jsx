import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import GradeDistributionChart from "./GradeDistributionChart";

const GRADES = ["AA", "AB", "BB", "BC", "CC", "CD", "DD"];
const DEFAULT_CUTOFFS = { AA: 90, AB: 80, BB: 70, BC: 60, CC: 50, CD: 40, DD: 30 };

const GRADE_POINTS = { AA: 10, AB: 9, BB: 8, BC: 7, CC: 6, CD: 5, DD: 4 };

const GRADE_COLORS = {
  AA: "#00b894",
  AB: "#00cec9",
  BB: "#0984e3",
  BC: "#6c5ce7",
  CC: "#fdcb6e",
  CD: "#e17055",
  DD: "#d63031",
};

export default function GradeSimulator({ subjectId, onGradesApplied }) {
  const [cutoffs, setCutoffs] = useState(DEFAULT_CUTOFFS);
  const [distribution, setDistribution] = useState({});
  const [totalStudents, setTotalStudents] = useState(0);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadExisting = async () => {
      try {
        const { data } = await api.get(`/grades/${subjectId}`);
        if (data) {
          setCutoffs({
            AA: data.AA,
            AB: data.AB,
            BB: data.BB,
            BC: data.BC,
            CC: data.CC,
            CD: data.CD,
            DD: data.DD,
          });
        }
      } catch {}
    };
    loadExisting();
  }, [subjectId]);

  const simulate = useCallback(async () => {
    try {
      setError("");
      const { data } = await api.post(`/grades/${subjectId}/simulate`, cutoffs);
      setDistribution(data.distribution);
      setTotalStudents(data.totalStudents);
    } catch (err) {
      setError(err.response?.data?.message || "Simulation failed");
    }
  }, [subjectId, cutoffs]);

  useEffect(() => {
    const timer = setTimeout(() => {
      simulate();
    }, 300);
    return () => clearTimeout(timer);
  }, [cutoffs, simulate]);

  const handleCutoffChange = (grade, value) => {
    const num = parseInt(value) || 0;
    setCutoffs((prev) => ({ ...prev, [grade]: num }));
    setSuccess("");
  };

  const isValid = () => {
    for (let i = 0; i < GRADES.length - 1; i++) {
      if (cutoffs[GRADES[i]] <= cutoffs[GRADES[i + 1]]) return false;
    }
    return cutoffs.DD >= 0 && cutoffs.AA <= 100;
  };

  const saveCutoffs = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await api.post(`/grades/${subjectId}`, cutoffs);
      setSuccess("Cutoffs saved successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save cutoffs");
    } finally {
      setSaving(false);
    }
  };

  const applyGrades = async () => {
    try {
      setApplying(true);
      setError("");
      setSuccess("");
      await api.post(`/grades/${subjectId}`, cutoffs);
      const { data } = await api.post(`/grades/${subjectId}/apply`);
      setSuccess(data.message);
      if (onGradesApplied) onGradesApplied();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply grades");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Grade Cutoffs</h3>
          <p className="text-dark-300 text-sm">Set minimum marks for each grade. Cutoffs must be in descending order.</p>

          <div className="space-y-3">
            {GRADES.map((grade) => (
              <div key={grade} className="flex items-center gap-4">
                <div className="flex items-center gap-2 w-24">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: GRADE_COLORS[grade] }} />
                  <span className="text-white font-semibold text-sm">{grade}</span>
                  <span className="text-dark-400 text-xs">({GRADE_POINTS[grade]})</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={cutoffs[grade]}
                  onChange={(e) => handleCutoffChange(grade, e.target.value)}
                  className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${GRADE_COLORS[grade]} ${cutoffs[grade]}%, #222233 ${cutoffs[grade]}%)`,
                  }}
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={cutoffs[grade]}
                  onChange={(e) => handleCutoffChange(grade, e.target.value)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-dark-600 border border-dark-500 text-white text-center text-sm focus:outline-none focus:border-accent-primary"
                />
              </div>
            ))}
          </div>

          {!isValid() && (
            <p className="text-danger text-sm">Cutoffs must be in strictly descending order (AA &gt; AB &gt; ... &gt; DD ≥ 0)</p>
          )}

          {error && <p className="text-danger text-sm">{error}</p>}
          {success && <p className="text-success text-sm">{success}</p>}

          <div className="flex gap-3 pt-2">
            <button
              onClick={saveCutoffs}
              disabled={!isValid() || saving}
              className="px-5 py-2.5 rounded-lg bg-dark-600 text-white font-medium text-sm hover:bg-dark-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Cutoffs"}
            </button>
            <button
              onClick={applyGrades}
              disabled={!isValid() || applying}
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {applying ? "Applying..." : "Apply Grades"}
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Distribution Preview
            {totalStudents > 0 && <span className="text-dark-300 text-sm font-normal ml-2">({totalStudents} students)</span>}
          </h3>
          <GradeDistributionChart distribution={distribution} />

          {totalStudents > 0 && (
            <div className="grid grid-cols-4 gap-2 mt-4">
              {[...GRADES, "Fail"].map((grade) => (
                <div key={grade} className="text-center p-2 rounded-lg bg-dark-600/50">
                  <p className="text-xs font-semibold" style={{ color: GRADE_COLORS[grade] || "#636e72" }}>
                    {grade}
                  </p>
                  <p className="text-white font-bold text-lg">{distribution[grade] || 0}</p>
                  <p className="text-dark-400 text-xs">
                    {Math.round(((distribution[grade] || 0) / totalStudents) * 100)}%
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
