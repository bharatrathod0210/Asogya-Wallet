import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { Eye, EyeOff, ArrowRight, ShieldCheck, FolderHeart, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import logo from '../assets/logo.png';

const features = [
  { icon: ShieldCheck, text: 'Secure health records in one place' },
  { icon: FolderHeart,  text: 'Manage family medical history' },
  { icon: Bell,         text: 'Medicine reminders & expense tracking' },
];

const Login = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { storeAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.login(form);
      const loggedInUser = res.data.data.user;
      storeAuth(res.data.data.token, loggedInUser);
      toast.success('Welcome back!');
      navigate(loggedInUser.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      {/* Left panel */}
      <div className="auth-panel-left">
        <div className="auth-panel-inner">
          <img src={logo} alt="Asogya" className="auth-logo" />
          <h2 className="auth-panel-heading">Your health,<br />organized.</h2>
          <p className="auth-panel-sub">Everything your family needs — documents, reminders, expenses — in one secure wallet.</p>
          <ul className="auth-features">
            {features.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="auth-feature-icon"><Icon size={15} /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="auth-panel-glow" />
      </div>

      {/* Right panel */}
      <div className="auth-panel-right">
        <div className="auth-form-box">
          <div className="auth-form-header">
            <h1>{t('auth.signIn')}</h1>
            <p>{t('auth.welcome')}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label className="input-label">{t('auth.email')}</label>
              <input
                type="email" className="input" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required autoFocus
              />
            </div>

            <div className="input-group">
              <label className="input-label">{t('auth.password')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'} className="input"
                  placeholder="••••••••" style={{ paddingRight: '2.75rem' }}
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="auth-eye-btn">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <div className="spinner" style={{ borderTopColor: '#fff' }} /> : (
                <>{t('auth.signIn')} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="auth-switch">
            {t('auth.noAccount')}{' '}
            <Link to="/register">{t('auth.createOne')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
