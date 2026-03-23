import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// User Pages
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import FamilyPage from './pages/FamilyPage';
import HospitalsPage from './pages/HospitalsPage';
import DocumentsPage from './pages/DocumentsPage';
import MedicalFoldersPage from './pages/MedicalFoldersPage';
import FolderDetailPage from './pages/FolderDetailPage';
import RemindersPage from './pages/RemindersPage';
import ExpensesPage from './pages/ExpensesPage';
import InsurancePage from './pages/InsurancePage';
import GovtSchemesPage from './pages/GovtSchemesPage';
import EmergencyContactsPage from './pages/EmergencyContactsPage';
import SettingsPage from './pages/SettingsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDataView from './pages/admin/AdminDataView';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminLogs from './pages/admin/AdminLogs';
import AdminTrash from './pages/admin/AdminTrash';
import AdminSettings from './pages/admin/AdminSettings';
import AdminFolderDetail from './pages/admin/AdminFolderDetail';

// Role-aware redirect — admin → /admin/dashboard, user → /dashboard
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
};

// Only renders for logged-in non-admin users
const UserRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <DashboardLayout />;
};

// Only renders for logged-in admin users
const AdminRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <AdminLayout />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#f0f0f0',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              fontSize: '0.875rem',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#0a0a0a' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#0a0a0a' } },
          }}
        />
        <Routes>
          {/* Auth routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* User Dashboard routes */}
          <Route element={<UserRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/family" element={<FamilyPage />} />
            <Route path="/hospitals" element={<HospitalsPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/medical-folders" element={<MedicalFoldersPage />} />
            <Route path="/medical-folders/:folder_id" element={<FolderDetailPage />} />
            <Route path="/diseases" element={<Navigate to="/medical-folders" replace />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/insurance" element={<InsurancePage />} />
            <Route path="/govt-schemes" element={<GovtSchemesPage />} />
            <Route path="/emergency-contacts" element={<EmergencyContactsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Admin routes — role: admin only */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/users/:id" element={<AdminUserDetail />} />
            <Route path="/admin/hospitals" element={<AdminHospitals />} />
            <Route path="/admin/data/hospitals" element={<AdminDataView resource="hospitals" title="All Hospitals" />} />
            <Route path="/admin/data/documents" element={<AdminDataView resource="documents" title="All Documents" />} />
            <Route path="/admin/data/expenses" element={<AdminDataView resource="expenses" title="All Expenses" />} />
            <Route path="/admin/data/family" element={<AdminDataView resource="family" title="All Family Members" />} />
            <Route path="/admin/data/reminders" element={<AdminDataView resource="reminders" title="All Reminders" />} />
            <Route path="/admin/data/insurance" element={<AdminDataView resource="insurance" title="All Insurance" />} />
            <Route path="/admin/data/govt-schemes" element={<AdminDataView resource="govt-schemes" title="All Govt Schemes" />} />
            <Route path="/admin/data/emergency-contacts" element={<AdminDataView resource="emergency-contacts" title="All Emergency Contacts" />} />
            <Route path="/admin/data/folders" element={<AdminDataView resource="folders" title="All Medical Folders" />} />
            <Route path="/admin/data/folders/:id" element={<AdminFolderDetail />} />
            <Route path="/admin/logs" element={<AdminLogs />} />
            <Route path="/admin/trash" element={<AdminTrash />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
