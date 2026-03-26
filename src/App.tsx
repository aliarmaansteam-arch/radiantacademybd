import { lazy, Suspense } from "react";
import { useDynamicFontSize } from "@/hooks/useDynamicFontSize";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Loader2 } from "lucide-react";

import { PublicLayout } from "@/components/layout/PublicLayout";
import LandingPage from "@/pages/LandingPage";

// Lazy-loaded routes
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const DynamicPage = lazy(() => import("@/pages/DynamicPage"));
const TeamMessagesPage = lazy(() => import("@/pages/TeamMessagesPage"));
const CourseDetailsPage = lazy(() => import("@/pages/CourseDetailsPage"));
const FaqPage = lazy(() => import("@/pages/FaqPage"));
const NoticePage = lazy(() => import("@/pages/NoticePage"));
const EnrollmentPage = lazy(() => import("@/pages/EnrollmentPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));

const StudentLayout = lazy(() => import("@/components/layout/StudentLayout"));
const StudentDashboard = lazy(() => import("@/pages/student/StudentDashboard"));
const StudentFees = lazy(() => import("@/pages/student/StudentFees"));
const StudentResults = lazy(() => import("@/pages/student/StudentResults"));
const StudentNotices = lazy(() => import("@/pages/student/StudentNotices"));
const StudentEditProfile = lazy(() => import("@/pages/student/StudentEditProfile"));
const StudentMessages = lazy(() => import("@/pages/student/StudentMessages"));

const AdminLayout = lazy(() => import("@/components/layout/AdminLayout"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminLandingEditor = lazy(() => import("@/pages/admin/AdminLandingEditor"));
const NotFound = lazy(() => import("@/pages/NotFound"));

// Lazy admin pages
const AdminPagesModule = () => import("@/pages/admin/AdminPages");
const lazyAdmin = (name: string) =>
  lazy(() => AdminPagesModule().then((mod) => ({ default: (mod as any)[name] })));

const AdminNavLinks = lazyAdmin("AdminNavLinks");
const AdminFooter = lazyAdmin("AdminFooter");
const AdminSocialLinks = lazyAdmin("AdminSocialLinks");
const AdminSiteSettings = lazyAdmin("AdminSiteSettings");
const AdminStaticPages = lazyAdmin("AdminStaticPages");
const AdminMessages = lazyAdmin("AdminMessages");
const AdminStudents = lazyAdmin("AdminStudents");
const AdminTeachers = lazyAdmin("AdminTeachers");
const AdminUserRoles = lazyAdmin("AdminUserRoles");
const AdminInvitations = lazyAdmin("AdminInvitations");
const AdminCourses = lazyAdmin("AdminCourses");
const AdminResults = lazyAdmin("AdminResults");
const AdminTimetable = lazyAdmin("AdminTimetable");
const AdminAttendance = lazyAdmin("AdminAttendance");
const AdminNotices = lazyAdmin("AdminNotices");
const AdminFees = lazyAdmin("AdminFees");
const AdminExpenses = lazyAdmin("AdminExpenses");
const AdminInventory = lazyAdmin("AdminInventory");
const AdminCRM = lazyAdmin("AdminCRM");
const AdminCommunication = lazyAdmin("AdminCommunication");
const AdminTextMessages = lazyAdmin("AdminTextMessages");
const AdminCourseCategories = lazyAdmin("AdminCourseCategories");
const AdminFaq = lazyAdmin("AdminFaq");
const AdminContactSettings = lazyAdmin("AdminContactSettings");
const AdminAuthPage = lazy(() => import("@/pages/admin/AdminAuthPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function FontSizeInjector() {
  useDynamicFontSize();
  return null;
}

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <FontSizeInjector />
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <LanguageProvider>
          <AuthProvider>
            <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/courses/:id" element={<CourseDetailsPage />} />
                <Route path="/pages/:slug" element={<DynamicPage />} />
                <Route path="/team-messages" element={<TeamMessagesPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/notices" element={<NoticePage />} />
                <Route path="/enrollment" element={<EnrollmentPage />} />
              </Route>

              {/* Auth */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Student Portal */}
              <Route path="/student" element={<ProtectedRoute><StudentLayout /></ProtectedRoute>}>
                <Route index element={<StudentDashboard />} />
                <Route path="fees" element={<StudentFees />} />
                <Route path="results" element={<StudentResults />} />
                <Route path="notices" element={<StudentNotices />} />
                <Route path="messages" element={<StudentMessages />} />
                <Route path="edit-profile" element={<StudentEditProfile />} />
              </Route>

              {/* Admin */}
              <Route path="/ra-admin" element={<ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="landing" element={<AdminLandingEditor />} />
                <Route path="nav-links" element={<AdminNavLinks />} />
                <Route path="footer" element={<AdminFooter />} />
                <Route path="social-links" element={<AdminSocialLinks />} />
                <Route path="site-settings" element={<AdminSiteSettings />} />
                <Route path="static-pages" element={<AdminStaticPages />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="teachers" element={<AdminTeachers />} />
                <Route path="user-roles" element={<AdminUserRoles />} />
                <Route path="invitations" element={<AdminInvitations />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="course-categories" element={<AdminCourseCategories />} />
                <Route path="results" element={<AdminResults />} />
                <Route path="timetable" element={<AdminTimetable />} />
                <Route path="attendance" element={<AdminAttendance />} />
                <Route path="notices" element={<AdminNotices />} />
                <Route path="fees" element={<AdminFees />} />
                <Route path="expenses" element={<AdminExpenses />} />
                <Route path="inventory" element={<AdminInventory />} />
                <Route path="crm" element={<AdminCRM />} />
                <Route path="communication" element={<AdminCommunication />} />
                <Route path="text-messages" element={<AdminTextMessages />} />
                <Route path="auth-page" element={<AdminAuthPage />} />
                <Route path="faq" element={<AdminFaq />} />
                <Route path="contact-settings" element={<AdminContactSettings />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </AuthProvider>
          </LanguageProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
