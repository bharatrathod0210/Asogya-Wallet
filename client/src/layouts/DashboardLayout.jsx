import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { authService } from '../services/api';
import Sidebar from '../components/Sidebar';
import { Menu, Bell, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div className="main-layout">
        <header className="top-bar">
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <Globe size={16} color="var(--text-secondary)" />
            <select
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer', outline: 'none' }}
              value={i18n.language}
              onChange={async (e) => {
                const lang = e.target.value;
                i18n.changeLanguage(lang);
                localStorage.setItem('aw_lang', lang);
                try {
                  await authService.updateProfile({ language: lang });
                } catch (err) { console.error('Failed to save language', err); }
              }}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="gu">GU</option>
            </select>
          </div>
          <button className="btn btn-ghost btn-icon">
            <Bell size={18} />
          </button>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--text-primary), var(--text-secondary))',
            color: 'var(--bg-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
