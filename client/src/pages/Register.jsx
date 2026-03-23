import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { ArrowRight, ShieldCheck, FolderHeart, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import logo from '../assets/logo.png';

const features = [
  { icon: ShieldCheck, text: 'Secure health records in one place' },
  { icon: FolderHeart,  text: 'Manage family medical history' },
  { icon: Bell,         text: 'Medicine reminders & expense tracking' },
];

const Register = () => {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', language: i18n.language || 'en' });
  const [loading, setLoading] = useState(false);
  const { storeAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.register(form);
      storeAuth(res.data.data.token, res.data.data.user);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (label, name, type = 'text', placeholder = '') => (
    <div className="input-group">
      <label className="input-label">{label}</label>
      <input
        type={type} className="input" placeholder={placeholder}
        value={form[name]} onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
        required={name !== 'phone'}
      />
    </div>
  );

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
            <h1>{t('auth.signUp')}</h1>
            <p>{t('auth.startManaging')}</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {field(t('auth.name'),     'name',     'text',     'John Doe')}
            {field(t('auth.email'),    'email',    'email',    'you@example.com')}
            {field(t('auth.phone'),    'phone',    'tel',      '+91 9876543210')}
            {field(t('auth.password'), 'password', 'password', '••••••••')}

            <div className="input-group">
              <label className="input-label">{t('auth.selectLanguage')}</label>
              <select className="input" value={form.language}
                onChange={e => { setForm(p => ({ ...p, language: e.target.value })); i18n.changeLanguage(e.target.value); }}>
                <option value="en">{t('auth.language.en')}</option>
                <option value="hi">{t('auth.language.hi')}</option>
                <option value="gu">{t('auth.language.gu')}</option>
              </select>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <div className="spinner" style={{ borderTopColor: '#fff' }} /> : (
                <>{t('auth.signUp')} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="auth-switch">
            {t('auth.hasAccount')}{' '}
            <Link to="/login">{t('auth.loginLink')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
