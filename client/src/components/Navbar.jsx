import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-dark-800/80 border-b border-dark-600/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={`/${user.role}`} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white font-bold text-sm transition-transform group-hover:scale-110">
              GC
            </div>
            <span className="text-lg font-bold text-white tracking-tight">GradeCurve</span>
          </Link>

          <div className="flex items-center gap-2">
            {user.role === "faculty" && (
              <>
                <Link
                  to="/faculty"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive("/faculty") && !isActive("/faculty/create")
                      ? "bg-accent-primary/15 text-accent-secondary"
                      : "text-dark-200 hover:text-white hover:bg-dark-600/50"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/faculty/create"
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive("/faculty/create")
                      ? "bg-accent-primary/15 text-accent-secondary"
                      : "text-dark-200 hover:text-white hover:bg-dark-600/50"
                  }`}
                >
                  New Subject
                </Link>
              </>
            )}
            {user.role === "student" && (
              <Link
                to="/student"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive("/student")
                    ? "bg-accent-primary/15 text-accent-secondary"
                    : "text-dark-200 hover:text-white hover:bg-dark-600/50"
                }`}
              >
                Dashboard
              </Link>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white text-xs font-semibold">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="text-sm">
                <p className="text-white font-medium leading-tight">{user.name}</p>
                <p className="text-dark-300 text-xs capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg text-sm font-medium text-dark-200 hover:text-white hover:bg-danger/15 hover:text-danger transition-all"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
