import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  CalendarClock,
  CircleUser,
  ClipboardCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  Home,
  Info,
  Landmark,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  Phone,
  Radio,
  ScrollText,
  UserCheck,
  Wallet,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

/**
 * Student top-bar navigation — mirrors the reference navbar exactly:
 * Home · About · Courses · Bank Details · Contact · My Courses.
 * Content pages (lessons, live, papers, tutes…) live inside the
 * "My Courses" area, not in the top bar.
 */
export const STUDENT_NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/about', label: 'About', icon: Info },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/bank-details', label: 'Bank Details', icon: Landmark },
  { to: '/contact', label: 'Contact', icon: Phone },
  { to: '/student', label: 'My Courses', icon: GraduationCap },
]

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: CircleUser },
  { to: '/admin/registrations', label: 'Registration Requests', icon: UserCheck },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/enrollments', label: 'Enrollments', icon: ClipboardCheck },
  { to: '/admin/payments', label: 'Monthly Payments', icon: Wallet },
  { to: '/admin/lessons', label: 'Recordings', icon: GraduationCap },
  { to: '/admin/live', label: 'Live Classes', icon: Radio },
  { to: '/admin/assignments', label: 'Assignments', icon: ListChecks },
  { to: '/admin/papers', label: 'Question Papers', icon: FileText },
  { to: '/admin/tutes', label: 'Tutes', icon: ClipboardList },
  { to: '/admin/submissions', label: 'Paper Submissions', icon: ClipboardCheck },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: CalendarClock },
  { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
]
