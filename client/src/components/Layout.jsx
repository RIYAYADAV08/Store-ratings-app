import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, roleLabel } from '../auth.jsx';

const NAV = {
  ADMIN: [['/admin', 'Overview'], ['/admin/users', 'Users'], ['/admin/stores', 'Stores']],
  USER: [['/stores', 'Stores']],
  STORE_OWNER: [['/owner', 'My store']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <header className="topbar">
        <span className="brand">Shelf Ratings</span>
        <nav aria-label="Main">
          {NAV[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
          <NavLink to="/password">Password</NavLink>
        </nav>
        <div className="who">
          <span>{user.name}<small>{roleLabel(user.role)}</small></span>
          <button className="btn" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
        </div>
      </header>
      <main className="page"><Outlet /></main>
    </>
  );
}
