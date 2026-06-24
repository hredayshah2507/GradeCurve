import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FacultyDashboard from "./pages/faculty/Dashboard";
import CreateSubject from "./pages/faculty/CreateSubject";
import SubjectDetail from "./pages/faculty/SubjectDetail";
import StudentDashboard from "./pages/student/Dashboard";
import SubjectView from "./pages/student/SubjectView";
import LoadingSpinner from "./components/LoadingSpinner";

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <Register />} />

        <Route path="/faculty" element={<ProtectedRoute role="faculty"><FacultyDashboard /></ProtectedRoute>} />
        <Route path="/faculty/create" element={<ProtectedRoute role="faculty"><CreateSubject /></ProtectedRoute>} />
        <Route path="/faculty/subject/:id" element={<ProtectedRoute role="faculty"><SubjectDetail /></ProtectedRoute>} />

        <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/subject/:id" element={<ProtectedRoute role="student"><SubjectView /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to={user ? `/${user.role}` : "/login"} replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
