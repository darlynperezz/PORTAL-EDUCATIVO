import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import CourseManagement from './pages/teacher/CourseManagement';
import SubmissionsView from './pages/teacher/SubmissionsView';
import EvaluationManagement from './pages/teacher/EvaluationManagement';
import CourseView from './pages/student/CourseView';
import TakeEvaluation from './pages/student/TakeEvaluation';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/course/:courseId"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <CourseManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/course/:courseId/evaluations"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <EvaluationManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher/assignment/:assignmentId/submissions"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <SubmissionsView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/course/:courseId"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <CourseView />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/evaluation/:evaluationId"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <TakeEvaluation />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
