import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

import HomePage from './pages/HomePage';
import RegisterPage from './pages/auth/RegisterPage';
import LoginPage from './pages/auth/LoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import BrowseItemsPage from './pages/items/BrowseItemsPage';
import LostItemsPage from './pages/items/LostItemsPage';
import FoundItemsPage from './pages/items/FoundItemsPage';
import ReportLostPage from './pages/items/ReportLostPage';
import ReportFoundPage from './pages/items/ReportFoundPage';
import EditItemPage from './pages/items/EditItemPage';
import ItemDetailsPage from './pages/items/ItemDetailsPage';
import StudentDashboardPage from './pages/dashboard/StudentDashboardPage';
import MyReportsPage from './pages/dashboard/MyReportsPage';
import MyClaimsPage from './pages/dashboard/MyClaimsPage';
import SavedItemsPage from './pages/dashboard/SavedItemsPage';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import SettingsPage from './pages/dashboard/SettingsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AboutPage from './pages/info/AboutPage';
import FaqPage from './pages/info/FaqPage';
import FeedbackPage from './pages/info/FeedbackPage';
import NotFoundPage from './pages/info/NotFoundPage';

function AppRoutes() {
  const { isDark } = useTheme();

  return (
    <>
      <Toaster
        position="top-right"
        containerStyle={{ top: 74 }}
        toastOptions={{
          duration: 3500,
          style: {
            background: isDark ? '#0F172A' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#0F172A',
            border: `1px solid ${isDark ? '#1E293B' : '#E2E8F0'}`,
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 500,
          },
        }}
      />

      <AppLayout>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/browse" element={<BrowseItemsPage />} />
          <Route path="/lost-items" element={<LostItemsPage />} />
          <Route path="/found-items" element={<FoundItemsPage />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />

          {/* Authenticated Student & Shared Pages */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report/lost"
            element={
              <ProtectedRoute>
                <ReportLostPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report/found"
            element={
              <ProtectedRoute>
                <ReportFoundPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/items/:id/edit"
            element={
              <ProtectedRoute>
                <EditItemPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                <MyReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-claims"
            element={
              <ProtectedRoute>
                <MyClaimsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <SavedItemsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Role-Restricted Admin Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Custom 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
