import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './context/authStore';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ClassListPage from './pages/teacher/ClassListPage';
import ClassDetailPage from './pages/teacher/ClassDetailPage';
import StudentManagePage from './pages/teacher/StudentManagePage';
import PointsPage from './pages/teacher/PointsPage';
import TeacherRankingsPage from './pages/teacher/TeacherRankingsPage';
import StatsPage from './pages/teacher/StatsPage';

// Student pages
import StudentHomePage from './pages/student/StudentHomePage';
import MyPetPage from './pages/student/MyPetPage';
import MyPointsPage from './pages/student/MyPointsPage';
import StudentRankingsPage from './pages/student/StudentRankingsPage';

// Layouts
import TeacherLayout from './components/teacher/TeacherLayout';
import StudentLayout from './components/student/StudentLayout';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <div className="text-5xl animate-float">🌟</div>
        <p className="text-gray-400 text-sm font-medium tracking-wide">星宠课堂加载中…</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, role }) {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }
  return children;
}

export default function App() {
  const { init, initialized } = useAuthStore();

  useEffect(() => {
    init();
  }, []);

  if (!initialized) return <LoadingScreen />;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Teacher routes */}
        <Route
          path="/teacher"
          element={
            <ProtectedRoute role="teacher">
              <TeacherLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<TeacherDashboard />} />
          <Route path="classes" element={<ClassListPage />} />
          <Route path="classes/:id" element={<ClassDetailPage />} />
          <Route path="students" element={<StudentManagePage />} />
          <Route path="points" element={<PointsPage />} />
          <Route path="rankings" element={<TeacherRankingsPage />} />
          <Route path="stats" element={<StatsPage />} />
        </Route>

        {/* Student routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentHomePage />} />
          <Route path="pet" element={<MyPetPage />} />
          <Route path="points" element={<MyPointsPage />} />
          <Route path="rankings" element={<StudentRankingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
