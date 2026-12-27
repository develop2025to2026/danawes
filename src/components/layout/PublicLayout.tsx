
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'

import { cn } from '../../lib/utils'
import { publicApi } from '../../lib/api/public'
import { formatPhone, whatsappLink } from '../../lib/identity'
import { useAuth } from '../../lib/auth'
import { STUDENT_NAV, type NavItem } from './nav'
import { SiteNavLinks } from './SiteNavLinks'
import type { AppSettings } from '../../lib/types'

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const { profile, logout } = useAuth()
  const navigate = useNavigate()

  /** Logged-in students see the reference navbar (incl. "My Courses"); visitors see the plain menu. */
  const isStudent = profile?.role === 'student'
  const navItems: NavItem[] = isStudent
    ? STUDENT_NAV
    : STUDENT_NAV.filter((i) => i.label !== 'My Courses')

  async function handleLogout() {
    await logout()
    navigate('/login')
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    let alive = true

    publicApi
      .getSettings()
      .then((s) => {
        if (alive) setSettings(s)
      })
      .catch(() => undefined)

    return () => {
      alive = false
    }
  }, [])

  const closeMenu = () => setOpen(false)

  const whatsappUrl = settings?.whatsapp_number
    ? whatsappLink(
        settings.whatsapp_number,
        'Hello, I want to know about Commerce with Manusha Gamage classes.'
      )
    : null
  const waNumber = settings?.whatsapp_number ?? ''
  const waDisplayLabel = settings?.whatsapp_display ?? null

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-violet-100/80 bg-white/90 shadow-[0_3px_18px_rgba(30,41,59,0.035)] backdrop-blur-xl">
        <div className="container-page">
          <div className="flex h-[76px] items-center justify-between gap-4">
            {/* BRAND */}

            <Link
              to="/"
              onClick={closeMenu}
              className="group flex shrink-0 items-center gap-3 rounded-xl"
              aria-label="Learn with Manusha home"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(109,40,217,0.20)] transition duration-300 group-hover:-translate-y-0.5">
                <GraduationCap size={23} aria-hidden="true" />
              </span>

              <span className="leading-tight">
                <span className="block text-[15px] font-extrabold tracking-tight text-ink-900">
                  Learn with Manusha Gamage
                </span>

                <span className="mt-1 block text-[10px] font-semibold tracking-[0.12em] text-violet-600">
                  COMMERCE WITH MANUSHA Gamage
                </span>
              </span>
            </Link>

            {/* DESKTOP NAVIGATION — shared component, identical to the portal */}
            <nav
              className="hidden items-center justify-center lg:flex"
              aria-label="Main navigation"
            >
              <SiteNavLinks items={navItems} />
            </nav>

            {/* DESKTOP ACTIONS */}

            {isStudent ? (
              <div className="flex shrink-0 items-center gap-2.5">
                <Link
                  to="/student"
                  className="flex items-center gap-2.5"
                  title="My Courses dashboard"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-[11px] font-extrabold text-white ring-2 ring-violet-100">
                    {(profile?.full_name ?? 'S')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? '')
                      .join('')}
                  </span>
                  <span className="hidden leading-tight md:block">
                    <span className="block max-w-[140px] truncate text-[13px] font-extrabold text-ink-900">
                      {(profile?.full_name ?? 'Student').split(' ')[0]}
                    </span>
                    <span className="block max-w-[140px] truncate text-[11px] font-medium text-slate-500">
                      Student Account
                    </span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Logout"
                  title="Logout"
                  className="rounded-xl border border-ink-200 bg-white p-2.5 text-ink-500 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden shrink-0 items-center gap-2 md:flex">
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 text-[13px] font-bold text-ink-700 transition-all hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                >
                  <LogIn size={16} aria-hidden="true" />
                  Student Login
                </Link>

                <Link
                  to="/register"
                  className="group inline-flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-5 text-[13px] font-bold text-white shadow-[0_5px_15px_rgba(109,40,217,0.18)] transition-all hover:-translate-y-0.5 hover:bg-violet-700"
                >
                  Get Started
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            )}

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 md:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label="Toggle navigation menu"
            >
              {open ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}

        {open && (
          <div className="border-t border-violet-100 bg-white shadow-[0_15px_30px_rgba(30,41,59,0.07)] md:hidden">
            <nav
              className="container-page py-4"
              aria-label="Mobile navigation"
            >
              <div className="mb-3 flex items-center gap-2 rounded-xl bg-violet-50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <GraduationCap size={21} />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink-900">
                    Learn with Manusha Gamage
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">
                    Your Commerce Learning Portal
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to !== '/student' && item.to !== '/courses'}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-violet-50 font-bold text-violet-700'
                          : 'text-ink-600 hover:bg-ink-50 hover:text-violet-700'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={16}
                          aria-hidden="true"
                          className={cn(
                            'shrink-0',
                            isActive ? 'text-violet-600' : 'text-slate-400',
                          )}
                        />
                        {item.label}
                        <ArrowRight size={15} className="ml-auto" />
                      </>
                    )}
                  </NavLink>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {isStudent ? (
                  <>
                    <Link
                      to="/student"
                      onClick={closeMenu}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 text-sm font-bold text-white transition hover:bg-violet-700"
                    >
                      <GraduationCap size={16} />
                      My Courses
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        closeMenu()
                        void handleLogout()
                      }}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-3 text-sm font-bold text-ink-700 transition hover:bg-violet-50"
                    >
                      <LogIn size={16} />
                      Login
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 text-sm font-bold text-white transition hover:bg-violet-700"
                    >
                      Register
                      <ArrowRight size={15} />
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* PAGE CONTENT */}

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      {/* FOOTER */}

      <footer className="border-t border-violet-100 bg-[#FAF9FF]">
        <div className="container-page py-12 sm:py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
            {/* BRAND INFORMATION */}

            <div className="lg:col-span-5">
              <Link
                to="/"
                className="inline-flex items-center gap-3 rounded-xl"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                  <GraduationCap size={23} />
                </span>

                <span className="leading-tight">
                  <span className="block text-base font-extrabold text-ink-900">
                    Learn with Manusha Gamage
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold tracking-[0.12em] text-violet-600">
                    COMMERCE WITH MANUSHA Gamage
                  </span>
                </span>
              </Link>

              <p className="mt-5 max-w-md text-sm leading-7 text-ink-500">
                The official online learning portal of Commerce with
                Manusha Gamage for G.C.E. O/L Commerce studies — recorded lessons,
                live classes, papers and feedback in one secure place.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-xs font-semibold text-violet-700">
                <ShieldCheck size={15} />
                Secure Student Learning Portal
              </div>
            </div>

            {/* EXPLORE LINKS */}

            <div className="lg:col-span-3">
              <div className="flex items-center gap-2">
                <span className="h-5 w-1 rounded-full bg-violet-500" />
                <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-900">
                  Explore
                </h3>
              </div>

              <ul className="mt-5 space-y-3">
                {[
                  { to: '/courses', label: 'Our Courses' },
                  { to: '/about', label: 'About the Teacher' },
                  { to: '/bank-details', label: 'Bank Payment Details' },
                  { to: '/register', label: 'Student Registration' },
                  { to: '/contact', label: 'Contact & Help' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-2 text-sm text-ink-500 transition-colors hover:text-violet-700"
                    >
                      <ArrowRight
                        size={13}
                        className="text-violet-400 transition-transform group-hover:translate-x-1"
                      />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* CONTACT */}

            <div className="lg:col-span-4">
              <div className="flex items-center gap-2">
                <span className="h-5 w-1 rounded-full bg-violet-500" />
                <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-ink-900">
                  Get in Touch
                </h3>
              </div>

              {whatsappUrl ? (
                <div className="mt-5 rounded-2xl border border-violet-100 bg-white p-5 shadow-[0_5px_20px_rgba(30,41,59,0.035)]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <MessageCircle size={22} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-ink-900">
                        WhatsApp Support
                      </p>
                      <p className="mt-1 text-xs text-ink-500">
                        Contact us about classes
                      </p>
                    </div>
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle size={17} />
                    {formatPhone('+' + waNumber.replace(/^\+/, ''))}
                    <ArrowRight size={15} />
                  </a>

                  {waDisplayLabel && (
                    <p className="mt-3 text-center text-xs text-ink-500">
                      {waDisplayLabel}
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-violet-100 bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <MessageCircle size={20} />
                    </div>

                    <p className="text-sm leading-6 text-ink-500">
                      Contact details appear here once configured by the
                      teacher.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FOOTER DIVIDER */}

          <div className="mt-12 border-t border-violet-100 pt-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-center text-xs leading-6 text-ink-400 sm:text-left">
                © {new Date().getFullYear()} Commerce with Manusha Gamage. All
                rights reserved.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-ink-500">
                <Link
                  to="/privacy"
                  className="transition-colors hover:text-violet-700"
                >
                  Privacy Policy
                </Link>

                <Link
                  to="/terms"
                  className="transition-colors hover:text-violet-700"
                >
                  Terms of Use
                </Link>

                <Link
                  to="/admin-login"
                  className="transition-colors hover:text-violet-700"
                >
                  Teacher Login
                </Link>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-400">
              <Sparkles size={12} />
              Learn with Purpose · Achieve with Confidence
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
