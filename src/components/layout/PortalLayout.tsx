
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'

import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/utils'
import type { NavItem } from './nav'
import { SiteNavLinks } from './SiteNavLinks'

function initials(name: string | undefined): string {
  if (!name) return '?'

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

interface PortalLayoutProps {
  variant: 'student' | 'admin'
  nav: NavItem[]
  title: string
}

export function PortalLayout({
  variant,
  nav,
  title,
}: PortalLayoutProps) {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await logout()
    navigate(variant === 'admin' ? '/admin-login' : '/login')
  }

  const closeMenu = () => setOpen(false)

  const navItems = (
    items: NavItem[],
    onNavigate?: () => void,
  ) =>
    items.map((n) => (
      <NavLink
        key={n.to}
        to={n.to}
        end={n.to === '/admin' || n.to === '/student'}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'group relative flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-semibold transition-all duration-200',
            isActive
              ? 'bg-violet-50 text-violet-700 shadow-sm'
              : 'text-ink-600 hover:bg-violet-50/70 hover:text-violet-700',
          )
        }
      >
        {({ isActive }) => (
          <>
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-violet-600 transition-opacity',
                isActive ? 'opacity-100' : 'opacity-0',
              )}
            />

            <n.icon
              size={18}
              aria-hidden="true"
              className={cn(
                'shrink-0 transition-colors',
                isActive
                  ? 'text-violet-600'
                  : 'text-ink-400 group-hover:text-violet-600',
              )}
            />

            <span className="min-w-0 flex-1 truncate">
              {n.label}
            </span>

            {isActive && (
              <ArrowRight
                size={15}
                className="shrink-0 text-violet-500"
              />
            )}
          </>
        )}
      </NavLink>
    ))

  const userCard = (onLogout?: () => void) => (
    <div className="rounded-2xl border border-violet-100 bg-[#FAF9FF] p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-extrabold text-white shadow-[0_5px_14px_rgba(109,40,217,0.18)]">
          {initials(profile?.full_name)}
        </span>

        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[13px] font-extrabold text-ink-900">
            {profile?.full_name || 'User'}
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-violet-600">
            <ShieldCheck size={12} />
            {variant === 'admin' ? 'Teacher / Admin' : 'Student Account'}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout ?? handleLogout}
          aria-label="Logout"
          title="Logout"
          className="rounded-xl p-2.5 text-ink-400 transition-all hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut size={17} />
        </button>
      </div>
    </div>
  )

  /**
   * STUDENT LAYOUT — no left sidebar, matching the reference screenshots:
   * a sticky top bar with brand + horizontal navigation, content centered
   * below. The admin dashboard keeps its sidebar layout.
   */
  if (variant === 'student') {
    return (
      <div className="min-h-screen bg-[#FAF9FF]">

        {/* TOP BAR */}
        <header className="sticky top-0 z-40 border-b border-violet-100 bg-white/95 shadow-[0_3px_18px_rgba(30,41,59,0.035)] backdrop-blur-xl">
          <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">

            {/* BRAND — identical to the public site brand */}
            <Link
              to="/student"
              className="group flex shrink-0 items-center gap-3 rounded-xl"
              aria-label="Learn with Manusha student portal"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(109,40,217,0.20)] transition duration-300 group-hover:-translate-y-0.5">
                <GraduationCap size={23} aria-hidden="true" />
              </span>
              <span className="leading-tight">
                <span className="block text-[15px] font-extrabold tracking-tight text-ink-900">
                  Learn with Manusha Gaamage
                </span>
                <span className="mt-1 block text-[10px] font-semibold tracking-[0.12em] text-violet-600">
                  COMMERCE WITH MANUSHA Gamage
                </span>
              </span>
            </Link>

            {/* DESKTOP NAV — shared with the public site: same design, same items */}
            <nav
              className="hidden min-w-0 flex-1 items-center justify-center lg:flex"
              aria-label="Student navigation"
            >
              <SiteNavLinks items={nav} />
            </nav>

            {/* USER — avatar + two-line name, like the reference */}
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-[11px] font-extrabold text-white ring-2 ring-violet-100">
                  {initials(profile?.full_name)}
                </span>
                <span className="hidden leading-tight md:block">
                  <span className="block max-w-[140px] truncate text-[13px] font-extrabold text-ink-900">
                    {(profile?.full_name ?? 'Student').split(' ')[0]}
                  </span>
                  <span className="block max-w-[140px] truncate text-[11px] font-medium text-slate-500">
                    {(profile?.full_name ?? '').split(' ').slice(1).join(' ') || 'Student account'}
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
                className="rounded-xl border border-ink-200 bg-white p-2.5 text-ink-500 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>

          {/* MOBILE NAV — same reference items, horizontally scrollable */}
          <nav
            className="flex gap-2 overflow-x-auto border-t border-violet-100 bg-white px-4 py-2.5 lg:hidden"
            aria-label="Student navigation (mobile)"
          >
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to !== '/student' && n.to !== '/courses'}
                className={({ isActive }) =>
                  cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors',
                    isActive
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700',
                  )
                }
              >
                <n.icon size={13} aria-hidden="true" />
                {n.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* PAGE CONTENT — centered, narrower like the screenshots */}
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9FF]">

      {/* DESKTOP SIDEBAR */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-violet-100 bg-white lg:flex">

        {/* BRAND */}

        <Link
          to={variant === 'admin' ? '/admin' : '/student'}
          className="group flex items-center gap-3 border-b border-violet-100 px-5 py-5"
          aria-label={`${title} home`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-[0_6px_16px_rgba(109,40,217,0.20)] transition-transform duration-300 group-hover:-translate-y-0.5">
            <GraduationCap size={23} />
          </span>

          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[15px] font-extrabold tracking-tight text-ink-900">
              {title}
            </span>

            <span className="mt-1 block text-[10px] font-semibold tracking-[0.12em] text-violet-600">
              COMMERCE WITH MANUSHA Gamage
            </span>
          </span>
        </Link>

        {/* NAVIGATION */}

        <div className="px-5 pb-2 pt-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-400">
            {variant === 'admin' ? 'Management' : 'Learning Portal'}
          </p>
        </div>

        <nav
          className="flex-1 space-y-1 overflow-y-auto px-3 pb-4"
          aria-label={`${title} navigation`}
        >
          {navItems(nav)}
        </nav>

        {/* USER PROFILE */}

        <div className="border-t border-violet-100 p-4">
          {userCard()}
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">

        {/* DESKTOP TOP HEADER */}

        <header className="sticky top-0 z-30 hidden h-[76px] items-center justify-between border-b border-violet-100/80 bg-white/90 px-8 shadow-[0_3px_18px_rgba(30,41,59,0.035)] backdrop-blur-xl lg:flex">

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-500">
              Commerce with Manusha Gamage
            </p>

            <h2 className="mt-1 text-sm font-extrabold text-ink-900">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-violet-50/60 px-3 py-2">
              <ShieldCheck size={16} className="text-violet-600" />

              <span className="text-xs font-semibold text-violet-700">
                Secure Learning Portal
              </span>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-extrabold text-white shadow-sm">
              {initials(profile?.full_name)}
            </div>
          </div>

        </header>

        {/* MOBILE HEADER */}

        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-3 border-b border-violet-100 bg-white/95 px-4 shadow-sm backdrop-blur-xl lg:hidden">

          <Link
            to={variant === 'admin' ? '/admin' : '/student'}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
              <GraduationCap size={21} />
            </span>

            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold text-ink-900">
                {title}
              </span>

              <span className="mt-1 block text-[9px] font-semibold tracking-[0.10em] text-violet-600">
                COMMERCE WITH MANUSHA Gamage
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-700 transition-all hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>

        </header>

        {/* MOBILE NAVIGATION DRAWER */}

        {open && (
          <div className="fixed inset-x-0 bottom-0 top-[68px] z-30 flex flex-col border-t border-violet-100 bg-white shadow-[0_15px_30px_rgba(30,41,59,0.08)] lg:hidden">

            <div className="p-4">

              <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <GraduationCap size={23} />
                </div>

                <div>
                  <p className="text-sm font-extrabold text-ink-900">
                    Learn with Manusha Gamage
                  </p> 

                  <p className="mt-1 text-[11px] text-ink-500">
                    Your Commerce Learning Portal
                  </p>
                </div>
              </div>

              <p className="mb-3 mt-6 px-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-400">
                Navigation
              </p>

            </div>

            <nav
              className="flex-1 space-y-1 overflow-y-auto px-4 pb-4"
              aria-label={`${title} mobile navigation`}
            >
              {navItems(nav, closeMenu)}
            </nav>

            <div className="border-t border-violet-100 p-4">

              {userCard(closeMenu)}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 text-sm font-bold text-rose-600 transition-all hover:bg-rose-100"
              >
                <LogOut size={16} />
                Logout
              </button>

            </div>

          </div>
        )}

        {/* PAGE CONTENT */}

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  )
}
