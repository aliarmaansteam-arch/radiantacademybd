import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import { PublicLayout } from "@/components/layout/PublicLayout";
import LandingPage from "@/pages/LandingPage";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import DynamicPage from "@/pages/DynamicPage";
import TeamMessagesPage from "@/pages/TeamMessagesPage";
import CourseDetailsPage from "@/pages/CourseDetailsPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";

import StudentLayout from "@/components/layout/StudentLayout";
import StudentDashboard from "@/pages/student/StudentDashboard";
import StudentFees from "@/pages/student/StudentFees";
import StudentResults from "@/pages/student/StudentResults";

import StudentNotices from "@/pages/student/StudentNotices";
import StudentEditProfile from "@/pages/student/StudentEditProfile";
import StudentMessages from "@/pages/student/StudentMessages";

import AdminLayout from "@/components/layout/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import {
  AdminLanding, AdminNavLinks, AdminFooter, AdminSocialLinks, AdminSiteSettings,
  AdminFloatingImages, AdminStaticPages, AdminMessages, AdminStudents, AdminTeachers,
  AdminUserRoles, AdminInvitations, AdminCourses, AdminResults, AdminTimetable,
  AdminAttendance, AdminNotices, AdminFees, AdminExpenses, AdminInventory,
  AdminCRM, AdminCommunication, AdminTextMessages, AdminCourseCategories,
} from "@/pages/admin/AdminPages";

import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <LanguageProvider>
          <AuthProvider>
            <Routes>
              {/* Public */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/courses/:id" element={<CourseDetailsPage />} />
                <Route path="/pages/:slug" element={<DynamicPage />} />
                <Route path="/team-messages" element={<TeamMessagesPage />} />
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
                <Route path="landing" element={<AdminLanding />} />
                <Route path="nav-links" element={<AdminNavLinks />} />
                <Route path="footer" element={<AdminFooter />} />
                <Route path="social-links" element={<AdminSocialLinks />} />
                <Route path="site-settings" element={<AdminSiteSettings />} />
                <Route path="floating-images" element={<AdminFloatingImages />} />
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
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
          </LanguageProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
