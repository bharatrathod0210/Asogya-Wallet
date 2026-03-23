import { Settings, Info, Database, Globe } from 'lucide-react';

const AdminSettings = () => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={24} color="#000000" /> System Settings
          </h1>
          <p className="page-subtitle">Global system configuration</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* System Info */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
            <Info size={18} color="var(--info)" /> System Information
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Application', value: 'Asogya Wallet' },
              { label: 'Version', value: '1.0.0' },
              { label: 'Stack', value: 'MERN (MongoDB, Express, React, Node)' },
              { label: 'Auth', value: 'JWT (7 days expiry)' },
              { label: 'File Storage', value: 'Local (server/uploads)' },
              { label: 'OCR Engine', value: 'Tesseract.js' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ fontWeight: 500 }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Language Config */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
            <Globe size={18} color="var(--success)" /> Language Configuration
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { lang: 'English (EN)', status: 'Active', file: 'locales/en.json' },
              { lang: 'Hindi (HI)', status: 'Active', file: 'locales/hi.json' },
              { lang: 'Gujarati (GU)', status: 'Active', file: 'locales/gu.json' },
            ].map(row => (
              <div key={row.lang} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{row.lang}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.file}</div>
                </div>
                <span className="badge badge-active">{row.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Database Info */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
            <Database size={18} color="var(--warning)" /> Database Models
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              'User', 'Hospital', 'Document', 'Expense', 'FamilyMember',
              'MedicineReminder', 'Insurance', 'GovtScheme', 'EmergencyContact',
              'DiseaseFolder', 'ActivityLog',
            ].map(model => (
              <div key={model} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 }} />
                {model}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
