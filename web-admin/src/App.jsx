import DashboardLayout from './layouts/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import CollegeDashboard from './pages/college/CollegeDashboard';
import AdvancedTestManager from './pages/shared/AdvancedTestManager';
import AnalyticsLeaderboard from './pages/shared/AnalyticsLeaderboard';
import SecureExamPreview from './pages/shared/SecureExamPreview';
import SubjectManager from './pages/shared/SubjectManager';

export default function App() {
  const activeRole = 'super_admin';

  return (
    <DashboardLayout
      title={activeRole === 'super_admin' ? 'Super Admin Console' : 'College Operations'}
      subtitle="Phase 3 foundation with role-aware dashboards, secure exams, scheduled tests, analytics, and leaderboard visibility."
    >
      {activeRole === 'super_admin' ? <AdminDashboard /> : <CollegeDashboard />}
      <SubjectManager />
      <AdvancedTestManager />
      <AnalyticsLeaderboard />
      <SecureExamPreview />
    </DashboardLayout>
  );
}
