
import { lazy, Suspense, type ComponentType } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { RequireRole } from './components/layout/RequireRole'
import { PortalLayout } from './components/layout/PortalLayout'
import { STUDENT_NAV, ADMIN_NAV } from './components/layout/nav'

/**
 * Loads either a named export or a default export.
 * This prevents lazy imports from resolving to undefined
 * when a page uses a different export style.
 */
function lazyPage(
  loader: () => Promise<any>,
  exportName?: string,
) {
  return lazy(async () => {
    const module = await loader()

    const component = exportName
      ? module[exportName] ?? module.default
      : module.default

    if (typeof component !== 'function') {
      throw new Error(
        `Unable to load page component: ${exportName ?? 'default export'}. Check the page exports.`,
      )
    }

    return {
      default: component as ComponentType<any>,
    }
  })
}

// Public site
const Home = lazyPage(() => import('./pages/public/Home'), 'Home')
const About = lazyPage(() => import('./pages/public/About'), 'About')
const Courses = lazyPage(() => import('./pages/public/Courses'), 'Courses')
const CourseDetail = lazyPage(() => import('./pages/public/Courses'), 'CourseDetail')
const Contact = lazyPage(() => import('./pages/public/Contact'), 'Contact')
const Login = lazyPage(() => import('./pages/public/Login'), 'Login')
const Register = lazyPage(() => import('./pages/public/Register'), 'Register')
const AdminLogin = lazyPage(() => import('./pages/public/AdminLogin'), 'AdminLogin')
const Privacy = lazyPage(() => import('./pages/public/Legal'), 'Privacy')
const Terms = lazyPage(() => import('./pages/public/Legal'), 'Terms')
const NotFound = lazyPage(() => import('./pages/public/NotFound'), 'NotFound')
const BankPage = lazyPage(() => import('./pages/public/BankDetails'), 'BankDetails')
const PublicLayout = lazyPage(
  () => import('./components/layout/PublicLayout'),
  'PublicLayout',
)

// Student portal
const StudentDashboard = lazyPage(() => import('./pages/student/Dashboard'), 'StudentDashboard')
const StudentPayments = lazyPage(() => import('./pages/student/Payments'), 'StudentPayments')
const StudentLessons = lazyPage(() => import('./pages/student/Lessons'), 'StudentLessons')
const StudentLive = lazyPage(() => import('./pages/student/LiveClasses'), 'StudentLive')
const StudentAssignments = lazyPage(() => import('./pages/student/Assignments'), 'StudentAssignments')
const StudentPapers = lazyPage(() => import('./pages/student/Papers'), 'StudentPapers')
const StudentTutes = lazyPage(() => import('./pages/student/Tutes'), 'StudentTutes')
const StudentNotifications = lazyPage(() => import('./pages/student/Notifications'), 'StudentNotifications')
const StudentProfile = lazyPage(() => import('./pages/student/Profile'), 'StudentProfile')
const StudentHelp = lazyPage(() => import('./pages/student/Help'), 'StudentHelp')
const StudentCourseDetail = lazyPage(
  () => import('./pages/student/CourseDetail'),
  'StudentCourseDetail',
)

// Admin dashboard
const AdminOverview = lazyPage(() => import('./pages/admin/Overview'), 'AdminOverview')
const AdminStudents = lazyPage(() => import('./pages/admin/Students'), 'AdminStudents')
const AdminRegistrations = lazyPage(() => import('./pages/admin/Students'), 'AdminRegistrations')
const AdminCourses = lazyPage(() => import('./pages/admin/Courses'), 'AdminCourses')
const AdminEnrollments = lazyPage(() => import('./pages/admin/Enrollments'), 'AdminEnrollments')
const AdminPayments = lazyPage(() => import('./pages/admin/Payments'), 'AdminPayments')
const AdminLessons = lazyPage(() => import('./pages/admin/Lessons'), 'AdminLessons')
const AdminLive = lazyPage(() => import('./pages/admin/LiveClasses'), 'AdminLive')
const AdminAssignments = lazyPage(() => import('./pages/admin/Assignments'), 'AdminAssignments')
const AdminPapers = lazyPage(() => import('./pages/admin/Papers'), 'AdminPapers')
const AdminTutes = lazyPage(() => import('./pages/admin/Tutes'), 'AdminTutes')
const AdminSubmissions = lazyPage(() => import('./pages/admin/Submissions'), 'AdminSubmissions')
const AdminAnnouncements = lazyPage(() => import('./pages/admin/Announcements'), 'AdminAnnouncements')
const AdminReports = lazyPage(() => import('./pages/admin/Reports'), 'AdminReports')
const AdminSettings = lazyPage(() => import('./pages/admin/Settings'), 'AdminSettings')
const AdminAudit = lazyPage(() => import('./pages/admin/Audit'), 'AdminAudit')

/** Loading spinner shown while a lazy route chunk is fetched. */
function RouteFallback() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center"
      role="status"
      aria-label="Loading page"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public website */}
          <Route element={<PublicLayout />} path="/">
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:id" element={<CourseDetail />} />
            <Route path="bank-details" element={<BankPage />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="admin-login" element={<AdminLogin />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Student portal */}
          <Route
            path="/student"
            element={
              <RequireRole role="student">
                <PortalLayout
                  variant="student"
                  nav={STUDENT_NAV}
                  title="Student Portal"
                />
              </RequireRole>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<StudentDashboard />} />
            <Route path="courses/:courseId" element={<StudentCourseDetail />} />
            <Route path="payments" element={<StudentPayments />} />
            <Route path="lessons" element={<StudentLessons />} />
            <Route path="live" element={<StudentLive />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="papers" element={<StudentPapers />} />
            <Route path="tutes" element={<StudentTutes />} />
            <Route path="notifications" element={<StudentNotifications />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="help" element={<StudentHelp />} />
          </Route>

          {/* Admin dashboard */}
          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <PortalLayout
                  variant="admin"
                  nav={ADMIN_NAV}
                  title="Teacher Dashboard"
                />
              </RequireRole>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="registrations" element={<AdminRegistrations />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="enrollments" element={<AdminEnrollments />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="lessons" element={<AdminLessons />} />
            <Route path="live" element={<AdminLive />} />
            <Route path="assignments" element={<AdminAssignments />} />
            <Route path="papers" element={<AdminPapers />} />
            <Route path="tutes" element={<AdminTutes />} />
            <Route path="submissions" element={<AdminSubmissions />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="audit" element={<AdminAudit />} />
          </Route>
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
