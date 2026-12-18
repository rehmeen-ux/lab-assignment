import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import TaskList from './components/TaskList';
import Login from './pages/Login';
import AddTask from './pages/AddTask';
import { useAuth } from './context/AuthContext';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const location = useLocation();
  return token && token.expiresAt > Date.now()
    ? children
    : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
export default function App() {
  return <>
    <Navbar />
    <Routes>
      <Route path="/" element={<TaskList />} />
      <Route path="/login" element={<Login />} />
      <Route path="/add" element={<ProtectedRoute><AddTask /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <footer className="footer">TaskBoard · Full Stack Development Lab 03</footer>
  </>;
}
