import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, Users, Building2, FileText,
  Pill, DollarSign, Shield, BookOpen, Phone, Settings,
  LogOut, User, FolderOpen,
} from 'lucide-react';
import logo from '../assets/logo.png';

const Sidebar = ({ open, setOpen }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      label: 'MAIN', items: [
        { to: '/dashboard', icon: LayoutDashboard, label: t('nav.dashboard') },
        { to: '/profile', icon: User, label: t('nav.profile', 'Profile') },
        { to: '/family', icon: Users, label: t('nav.family') },
        { to: '/hospitals', icon: Building2, label: t('nav.hospitals') },
        { to: '/documents', icon: FileText, label: t('nav.documents') },
      ],
    },
    {
      label: 'HEALTH', items: [
        { to: '/medical-folders', icon: FolderOpen, label: t('nav.medicalFolders', 'Medical Folders') },
        { to: '/reminders', icon: Pill, label: t('nav.reminders') },
      ],
    },
    {
      label: 'FINANCE', items: [
        { to: '/expenses', icon: DollarSign, label: t('nav.expenses') },
        { to: '/insurance', icon: Shield, label: t('nav.insurance') },
        { to: '/govt-schemes', icon: BookOpen, label: t('nav.govtSchemes') },
      ],
    },
    {
      label: 'SAFETY', items: [
        { to: '/emergency-contacts', icon: Phone, label: t('nav.emergencyContacts') },
      ],
    },
    {
      label: 'ACCOUNT', items: [
        { to: '/settings', icon: Settings, label: t('nav.settings', 'Settings') },
      ],
    },
  ];

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setOpen(false)} />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <img src={logo} alt="Asogya" style={{ width: '100%', maxHeight: 60, objectFit: 'contain' }} />
        </div>

        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.label}>
              <div className="nav-section-title">{section.label}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', marginBottom: '0.25rem' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--text-primary), var(--text-secondary))',
              color: 'var(--bg-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--text-secondary)' }} onClick={handleLogout}>
            <LogOut size={16} />
            {t('nav.signOut')}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
