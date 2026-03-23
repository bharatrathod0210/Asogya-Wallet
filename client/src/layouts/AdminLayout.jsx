import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { authService } from '../services/api';
import AdminSidebar from '../components/AdminSidebar';
import { Menu, Globe, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AdminLayout = () => {
  const { i18n } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      <AdminSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
      <div className="main-layout">
        <header className="top-bar" style={{ borderBottomColor: 'var(--bg-hover)' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#000000', fontWeight: 600 }}>
            <ShieldCheck size={18} />
            Admin Mode
          </div>
          {/* <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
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
          </div> */}
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
