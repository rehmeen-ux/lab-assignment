import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="app-header">
    <nav className="app-navbar wrap" aria-label="Main navigation">
      <Link to="/" className="brand"><span>✓</span> TaskBoard</Link>
      <div className="nav-links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/add">Add Task</NavLink>
        {token ? <>
          <span className="nav-user">{user?.name}</span>
          <button className="link-button" onClick={() => { logout(); navigate('/'); }}>Logout</button>
        </> : <NavLink to="/login">Login</NavLink>}
      </div>
    </nav>
  </header>;
}
