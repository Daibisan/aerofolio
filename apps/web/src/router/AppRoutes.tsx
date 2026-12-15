import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicShell } from '../components/landing/PublicShell';
import { PortfolioShell } from '../components/portfolio/PortfolioShell';
import { StudentShell } from '../components/student/StudentShell';
import { StudentDashboardPage } from '../components/student/StudentDashboardPage';
import { StudentAchievementsPage } from '../components/student/StudentAchievementsPage';
import { StudentOrganizationsPage } from '../components/student/StudentOrganizationsPage';
import { StudentTrainingsPage } from '../components/student/StudentTrainingsPage';
import { StudentCommunityPage } from '../components/student/StudentCommunityPage';
import { StudentProfilePage } from '../components/student/StudentProfilePage';
import { AdminShell } from '../components/admin/AdminShell';
import { AdminDashboardPage } from '../components/admin/AdminDashboardPage';
import { AdminVerificationsPage } from '../components/admin/AdminVerificationsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Halaman Publik & Portofolio Standalone */}
      <Route path="/" element={<PublicShell />} />
      <Route path="/portfolio/:nim" element={<PortfolioShell />} />

      {/* Portal Mahasiswa (Protected) */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboardPage />} />
        <Route path="achievements" element={<StudentAchievementsPage />} />
        <Route path="organizations" element={<StudentOrganizationsPage />} />
        <Route path="trainings" element={<StudentTrainingsPage />} />
        <Route path="community" element={<StudentCommunityPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>

      {/* Portal Admin Verifikator Kampus (Protected) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="verifications" element={<AdminVerificationsPage />} />
      </Route>

      {/* Fallback 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}