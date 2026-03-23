import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { useTranslation } from 'react-i18next';
import { Globe, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी (Hindi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
];

const SettingsPage = () => {
  const { user, storeAuth } = useAuth();
  const { i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [lang, setLang] = useState(user?.language || 'en');

  const handleSaveLanguage = async () => {
    setSaving(true);
    try {
      i18n.changeLanguage(lang);
      localStorage.setItem('aw_lang', lang);
      const res = await authService.updateProfile({ language: lang });
      storeAuth(localStorage.getItem('aw_token'), res.data.data);
      toast.success('Language updated');
    } catch {
      toast.error('Failed to save language');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={22} /> Settings
          </h1>
          <p className="page-subtitle">Manage your preferences</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontWeight: 600 }}>
          <Globe size={18} /> Language Preference
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {LANGUAGES.map(l => (
            <label key={l.code} style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.75rem 1rem', border: `1px solid ${lang === l.code ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              background: lang === l.code ? 'var(--accent-dim)' : 'transparent',
            }}>
              <input type="radio" name="lang" value={l.code} checked={lang === l.code}
                onChange={() => setLang(l.code)} style={{ accentColor: 'var(--accent)' }} />
              <span style={{ fontWeight: lang === l.code ? 600 : 400 }}>{l.label}</span>
            </label>
          ))}
        </div>
        <button className="btn btn-primary" style={{ marginTop: '1.25rem' }} onClick={handleSaveLanguage} disabled={saving}>
          {saving ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
