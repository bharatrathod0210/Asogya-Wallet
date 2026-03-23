import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, FileText,
  DollarSign, LogOut,
  Pill, Shield, BookOpen, Phone, Activity, Trash2, Settings,
  FolderOpen, UserCircle, ChevronDown, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import logo from '../assets/logo.png';

const SectionLink = ({ to, icon: Icon, label, onClick }) => (
  <NavLink to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClick}>
    <Icon size={17} />
    {label}
  </NavLink>
);

// Use a ref-based approach so open state survives i18n re-renders
const CollapseSection = ({ id, label, children, openSections, toggleSection }) => {
  const open = openSections[id] ?? true;
  return (
    <div>
      <button onClick={() => toggleSection(id)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.25rem 0.75rem', background: 'none', border: 'none', cursor: 'pointer',
          fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em',
          color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '0.5rem',
        }}>
        {label}
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      {open && children}
    </div>
  );
};

const AdminSidebar = ({ open, setOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);

  // All section open states in one place — survives i18n re-renders
  const [openSections, setOpenSections] = useState({
    overview: true,
    users: true,
    hospitals: true,
    medical: false,
    insurance: false,
    system: true,
  });

  const toggleSection = (id) =>
    setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={close} />}
      <aside className={`sidebar ${open ? 'open' : ''}`} style={{ borderRightColor: '#000000' }}>

        {/* Logo */}
        <div className="sidebar-logo">
          <img src={logo} alt="Asogya" style={{ width: '100%', maxHeight: 60, objectFit: 'contain' }} />
        </div>

        <nav className="sidebar-nav">

          <CollapseSection id="overview" label="Overview" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={close} />
          </CollapseSection>

          <CollapseSection id="users" label="Users" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/users" icon={Users} label="All Users" onClick={close} />
          </CollapseSection>

          <CollapseSection id="hospitals" label="Hospitals" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/hospitals" icon={Building2} label="All Hospitals" onClick={close} />
          </CollapseSection>

          <CollapseSection id="medical" label="Medical Data" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/data/folders"   icon={FolderOpen} label="Medical Folders" onClick={close} />
            <SectionLink to="/admin/data/documents" icon={FileText}   label="Documents"       onClick={close} />
            <SectionLink to="/admin/data/family"    icon={UserCircle} label="Family Members"  onClick={close} />
            <SectionLink to="/admin/data/expenses"  icon={DollarSign} label="Expenses"        onClick={close} />
            <SectionLink to="/admin/data/reminders" icon={Pill}       label="Reminders"       onClick={close} />
          </CollapseSection>

          <CollapseSection id="insurance" label="Insurance & Schemes" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/data/insurance"          icon={Shield}   label="Insurance"          onClick={close} />
            <SectionLink to="/admin/data/govt-schemes"       icon={BookOpen} label="Govt Schemes"       onClick={close} />
            <SectionLink to="/admin/data/emergency-contacts" icon={Phone}    label="Emergency Contacts" onClick={close} />
          </CollapseSection>

          <CollapseSection id="system" label="System" openSections={openSections} toggleSection={toggleSection}>
            <SectionLink to="/admin/logs"     icon={Activity} label="Activity Logs"        onClick={close} />
            <SectionLink to="/admin/trash"    icon={Trash2}   label="Deleted Data (Trash)" onClick={close} />
            <SectionLink to="/admin/settings" icon={Settings} label="System Settings"      onClick={close} />
          </CollapseSection>

        </nav>

        {/* User footer */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', marginBottom: '0.25rem' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: '#000000',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#000000' }}>Administrator</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--text-secondary)' }} onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

      </aside>
    </>
  );
};

export default AdminSidebar;
