import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import { ThemeProvider } from './context/ThemeContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ContactUsPage from './pages/ContactUsPage';
import ConsumerProfilePage from './pages/ConsumerProfilePage';
import DashboardWrapper from './pages/DashboardWrapper';
import ConsumerDashboard from './pages/ConsumerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SubAdminDashboard from './pages/SubAdminDashboard';
import ServicesPage from './pages/ServicesPage';
import BrowseServicesPage from './pages/BrowseServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import CreateServicePage from './pages/CreateServicePage';
import SmartServiceBriefPage from './pages/SmartServiceBriefPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookingDetailPage from './pages/BookingDetailPage';
import QualityAuditPage from './pages/QualityAuditPage';
import ProviderBookingsPage from './pages/provider/ProviderBookingsPage';
import MyServicesPage from './pages/provider/MyServicesPage';
import ServiceDetailViewPage from './pages/provider/ServiceDetailViewPage';
import ProviderSchedulePage from './pages/provider/ProviderSchedulePage';
import SkillProgressionPage from './pages/provider/SkillProgressionPage';
import QualityAuditResultsPage from './pages/provider/QualityAuditResultsPage';
import ProviderEarningsPage from './pages/provider/ProviderEarningsPage';
import ProviderProfilePage from './pages/provider/ProviderProfilePage';
import ProvidersManagementPage from './pages/admin/ProvidersManagementPage';
import BookingManagementPage from './pages/admin/BookingManagementPage';
import FlaggedProvidersPage from './pages/admin/FlaggedProvidersPage';
import AnalyticsDashboardPage from './pages/admin/AnalyticsDashboardPage';
import UsersManagementPage from './pages/admin/UsersManagementPage';
import UserDetailPage from './pages/admin/UserDetailPage';
import ServicesManagementPage from './pages/admin/ServicesManagementPage';
import CommissionSettingsPage from './pages/admin/CommissionSettingsPage';
import ContactMessagesPage from './pages/subadmin/ContactMessagesPage';
import ServiceReviewQueuePage from './pages/subadmin/ServiceReviewQueuePage';
import ServiceDetailReviewPage from './pages/subadmin/ServiceDetailReviewPage';
import AddCategoryPage from './pages/subadmin/AddCategoryPage';
import DisputeManagementPage from './pages/subadmin/DisputeManagementPage';
import PaymentFailedPage from './pages/PaymentFailedPage';
import LoyaltyWalletPage from './pages/LoyaltyWalletPage';
import NoAccessPage from './pages/NoAccessPage';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#151821',
              color: '#F5F5F7',
              border: '1px solid #2A2D3A',
            },
            success: {
              iconTheme: {
                primary: '#2EE6A6',
                secondary: '#151821',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#151821',
              },
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/no-access" element={<NoAccessPage />} />
          
          {/* Public Services Page - For guests and general browsing */}
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          
          {/* Guest Only Routes (redirect if authenticated) */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          
          {/* Consumer Dashboard Routes - Nested with persistent layout */}
          <Route
            path="/consumer"
            element={
              <ProtectedRoute allowedRoles={['CONSUMER']}>
                <DashboardWrapper />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<ConsumerDashboard />} />
            <Route path="profile" element={<ConsumerProfilePage />} />
            <Route path="loyalty" element={<LoyaltyWalletPage />} />
            <Route path="services" element={<BrowseServicesPage />} />
            <Route path="services/:id" element={<ServiceDetailPage />} />
            <Route path="bookings" element={<MyBookingsPage />} />
            <Route path="bookings/:bookingId" element={<BookingDetailPage />} />
            <Route path="bookings/:bookingId/audit" element={<QualityAuditPage />} />
            <Route path="book/:serviceId" element={<SmartServiceBriefPage />} />
            <Route path="booking/:bookingId/confirm" element={<BookingConfirmationPage />} />
          </Route>
          
          {/* Payment Routes */}
          <Route
            path="/payment/failed"
            element={
              <ProtectedRoute allowedRoles={['CONSUMER']}>
                <PaymentFailedPage />
              </ProtectedRoute>
            }
          />
          
          {/* Provider Dashboard Routes - Nested with persistent layout */}
          <Route
            path="/provider"
            element={
              <ProtectedRoute allowedRoles={['PROVIDER']}>
                <DashboardWrapper />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<ProviderDashboard />} />
            <Route path="bookings" element={<ProviderBookingsPage />} />
            <Route path="bookings/:bookingId" element={<BookingDetailPage />} />
            <Route path="services" element={<MyServicesPage />} />
            <Route path="services/create" element={<CreateServicePage />} />
            <Route path="services/:id" element={<ServiceDetailViewPage />} />
            <Route path="services/:id/edit" element={<CreateServicePage />} />
            <Route path="schedule" element={<ProviderSchedulePage />} />
            <Route path="skill-progression" element={<SkillProgressionPage />} />
            <Route path="earnings" element={<ProviderEarningsPage />} />
            <Route path="audit-results" element={<QualityAuditResultsPage />} />
            <Route path="profile" element={<ProviderProfilePage />} />
          </Route>
          
          {/* Sub-Admin Dashboard Routes - Nested with persistent layout */}
          <Route
            path="/subadmin"
            element={
              <ProtectedRoute allowedRoles={['SUB_ADMIN']}>
                <DashboardWrapper />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<SubAdminDashboard />} />
            <Route path="messages" element={<ContactMessagesPage />} />
            <Route path="services" element={<ServiceReviewQueuePage />} />
            <Route path="services/:serviceId/review" element={<ServiceDetailReviewPage />} />
            <Route path="addcategory" element={<AddCategoryPage />} />
            <Route path="disputes" element={<DisputeManagementPage />} />
          </Route>
          
          {/* Admin Dashboard Routes - Nested with persistent layout */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardWrapper />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UsersManagementPage />} />
            <Route path="users/:id" element={<UserDetailPage />} />
            <Route path="services" element={<ServicesManagementPage />} />
            <Route path="bookings" element={<BookingManagementPage />} />
            <Route path="providers" element={<ProvidersManagementPage />} />
            <Route path="flagged-providers" element={<FlaggedProvidersPage />} />
            <Route path="analytics" element={<AnalyticsDashboardPage />} />
            <Route path="commissionUI" element={<CommissionSettingsPage />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
