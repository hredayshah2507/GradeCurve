import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("faculty");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await register(name, email, password, role);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-dark-900">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-accent-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-accent-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-accent-glow">
            GC
          </div>
          <h1 className="text-3xl font-bold text-white">Create account</h1>
          <p className="text-dark-300 mt-2">Join GradeCurve to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-dark-800/50 backdrop-blur-sm border border-dark-600/50 rounded-2xl p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-dark-200 mb-2">Full Name</label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Dr. John Doe"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-dark-200 mb-2">Email</label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@university.edu"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-dark-200 mb-2">Password</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Min 6 characters"
              className="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-500 text-white placeholder-dark-400 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-200 mb-2">Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("faculty")}
                className={`py-3 rounded-xl text-sm font-semibold transition-all border ${
                  role === "faculty"
                    ? "bg-accent-primary/15 border-accent-primary text-accent-secondary"
                    : "bg-dark-700 border-dark-500 text-dark-200 hover:border-dark-400"
                }`}
              >
                Faculty
              </button>
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-3 rounded-xl text-sm font-semibold transition-all border ${
                  role === "student"
                    ? "bg-accent-primary/15 border-accent-primary text-accent-secondary"
                    : "bg-dark-700 border-dark-500 text-dark-200 hover:border-dark-400"
                }`}
              >
                Student
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-semibold transition-all hover:opacity-90 hover:shadow-lg hover:shadow-accent-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-center text-dark-300 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-accent-secondary hover:text-accent-primary transition-colors font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
