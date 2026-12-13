import { Link, useNavigate } from 'react-router-dom';
import api from '../api.js';
import { useAuth, homeFor } from '../auth.jsx';
import UserForm from '../components/UserForm.jsx';

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="auth">
      <h1>Create your account</h1>
      <p className="lede">Sign up to rate the stores you visit.</p>
      <UserForm
        submitLabel="Sign up"
        onSubmit={async (v) => {
          const { data } = await api.post('/auth/signup', { name: v.name, email: v.email, address: v.address, password: v.password });
          login(data);
          navigate(homeFor(data.user.role), { replace: true });
        }}
      />
      <p className="alt">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}
