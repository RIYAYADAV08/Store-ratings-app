import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, homeFor } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import AdminOverview from './pages/AdminOverview.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStores from './pages/UserStores.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';

function Guard({ roles, children }) {
  const { user } = useAuth();
  return roles.includes(user.role) ? children : <Navigate to={homeFor(user.role)} replace />;
}

export default function App() {
  const { user } = useAuth();
  const admin = (el) => <Guard roles={['ADMIN']}>{el}</Guard>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Signup />} />
      <Route element={<Layout />}>
        <Route path="/admin" element={admin(<AdminOverview />)} />
        <Route path="/admin/users" element={admin(<AdminUsers />)} />
        <Route path="/admin/stores" element={admin(<AdminStores />)} />
        <Route path="/stores" element={<Guard roles={['USER']}><UserStores /></Guard>} />
        <Route path="/owner" element={<Guard roles={['STORE_OWNER']}><OwnerDashboard /></Guard>} />
        <Route path="/password" element={<ChangePassword />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/login'} replace />} />
    </Routes>
  );
}
