import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderSearch,
  Download,
  CalendarClock,
  LifeBuoy,
  Award,
  Heart,
  Receipt,
  User,
  Settings,
  FolderCode,
  Tag,
  Code2,
  Users,
  CreditCard,
  RotateCcw,
  Clock,
  UserCog,
  TicketPercent,
  MessageSquareQuote,
  FileText,
  Bell,
  BarChart3,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import PublicLayout from './components/layout/PublicLayout';
import PortalLayout from './components/layout/PortalLayout';

import HomePage from './pages/public/HomePage';
import ProjectsPage from './pages/public/ProjectsPage';
import CategoryPage from './pages/public/CategoryPage';
import ProjectDetailsPage from './pages/public/ProjectDetailsPage';
import ConsultationBookingPage from './pages/public/ConsultationBookingPage';
import { AboutPage, ContactPage, FaqPage, LegalPage, VerifyCertificatePage } from './pages/public/InfoPages';

import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from './pages/auth/AuthPages';

import StudentDashboardPage from './pages/student/StudentDashboardPage';
import { StudentPurchasesPage, StudentDownloadsPage } from './pages/student/StudentDownloadsAndPurchases';
import { StudentConsultationsPage, StudentSupportPage } from './pages/student/StudentConsultationsAndSupport';
import {
  StudentOrdersPage,
  StudentCertificatesPage,
  StudentWishlistPage,
  StudentProfilePage,
  StudentSettingsPage,
} from './pages/student/StudentAccountPages';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import { AdminProjectsPage, AdminTaxonomyPage } from './pages/admin/AdminProjectsPage';
import { AdminStudentsPage, AdminFinancePage, AdminConsultationsPage } from './pages/admin/AdminOperationsPages';
import {
  AdminSupportPage,
  AdminCertificatesPage,
  AdminTeamPage,
  AdminMarketingCmsPage,
  AdminSettingsPage,
} from './pages/admin/AdminGovernancePages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
});

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="h-8 w-8 rounded-full border-4 border-[#2563EB] border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.roleType)) {
    return <Navigate to={user.roleType === 'ADMIN' ? '/admin' : '/student'} replace />;
  }
  return children;
}

const studentNav = [
  { label: 'Dashboard', to: '/student', end: true, icon: LayoutDashboard },
  { label: 'My Purchases', to: '/student/purchases', icon: ShoppingBag },
  { label: 'Browse Projects', to: '/projects', icon: FolderSearch },
  { label: 'My Downloads', to: '/student/downloads', icon: Download },
  { label: 'My Consultations', to: '/student/consultations', icon: CalendarClock },
  { label: 'Support Tickets', to: '/student/support', icon: LifeBuoy },
  { label: 'My Certificates', to: '/student/certificates', icon: Award },
  { label: 'Wishlist', to: '/student/wishlist', icon: Heart },
  { label: 'Orders & Payments', to: '/student/orders', icon: Receipt },
  { label: 'Profile', to: '/student/profile', icon: User },
  { label: 'Settings', to: '/student/settings', icon: Settings },
];

const adminNav = [
  { label: 'Dashboard', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Projects', to: '/admin/projects', icon: FolderCode },
  { label: 'Categories', to: '/admin/categories', icon: Tag },
  { label: 'Programming Languages', to: '/admin/languages', icon: Code2 },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Refunds', to: '/admin/refunds', icon: RotateCcw },
  { label: 'Consultations', to: '/admin/consultations', icon: CalendarClock },
  { label: 'Consultation Slots', to: '/admin/consultation-slots', icon: Clock },
  { label: 'Internal Team', to: '/admin/team', icon: UserCog },
  { label: 'Support Tickets', to: '/admin/support', icon: LifeBuoy },
  { label: 'Certificates', to: '/admin/certificates', icon: Award },
  { label: 'Coupons', to: '/admin/coupons', icon: TicketPercent },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Website CMS', to: '/admin/cms', icon: FileText },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketplace */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
                <Route path="/categories" element={<CategoryPage mode="category" />} />
                <Route path="/categories/:slug" element={<CategoryPage mode="category" />} />
                <Route path="/languages/:slug" element={<CategoryPage mode="language" />} />
                <Route path="/consultations/book" element={<ConsultationBookingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/legal/:slug" element={<LegalPage />} />
                <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
                <Route path="/verify-certificate/:certificateCode" element={<VerifyCertificatePage />} />

                {/* Auth */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
              </Route>

              {/* Student Portal */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}>
                    <PortalLayout title="Student Portal" navItems={studentNav} accent="blue" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentDashboardPage />} />
                <Route path="purchases" element={<StudentPurchasesPage />} />
                <Route path="downloads" element={<StudentDownloadsPage />} />
                <Route path="consultations" element={<StudentConsultationsPage />} />
                <Route path="support" element={<StudentSupportPage />} />
                <Route path="certificates" element={<StudentCertificatesPage />} />
                <Route path="wishlist" element={<StudentWishlistPage />} />
                <Route path="orders" element={<StudentOrdersPage />} />
                <Route path="profile" element={<StudentProfilePage />} />
                <Route path="settings" element={<StudentSettingsPage />} />
              </Route>

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <PortalLayout title="Admin Portal" navItems={adminNav} accent="violet" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="categories" element={<AdminTaxonomyPage type="categories" />} />
                <Route path="languages" element={<AdminTaxonomyPage type="languages" />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="orders" element={<AdminFinancePage tab="orders" />} />
                <Route path="payments" element={<AdminFinancePage tab="payments" />} />
                <Route path="refunds" element={<AdminFinancePage tab="refunds" />} />
                <Route path="consultations" element={<AdminConsultationsPage mode="bookings" />} />
                <Route path="consultation-slots" element={<AdminConsultationsPage mode="slots" />} />
                <Route path="team" element={<AdminTeamPage />} />
                <Route path="support" element={<AdminSupportPage />} />
                <Route path="certificates" element={<AdminCertificatesPage />} />
                <Route path="coupons" element={<AdminMarketingCmsPage section="coupons" />} />
                <Route path="testimonials" element={<AdminMarketingCmsPage section="testimonials" />} />
                <Route path="cms" element={<AdminMarketingCmsPage section="cms" />} />
                <Route path="notifications" element={<AdminMarketingCmsPage section="notifications" />} />
                <Route path="reports" element={<AdminFinancePage tab="reports" />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
