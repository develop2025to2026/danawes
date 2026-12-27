import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/utils'
import type { NavItem } from './nav'

/**
 * Shared top-bar navigation links used by BOTH the public site and the
 * student portal, so the two bars render an identical design (reference
 * navbar): icon + label in gray, turning cyan when active or hovered.
 */
export function SiteNavLinks({ items }: { items: NavItem[] }) {
  return (
    <>
      {items.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.to !== '/student' && n.to !== '/courses'}
          className={({ isActive }) =>
            cn(
              'group flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13.5px] transition-colors',
              isActive
                ? 'font-bold text-violet-700'
                : 'font-semibold text-slate-600 hover:text-violet-700',
            )
          }
        >
          {({ isActive }) => (
            <>
              <n.icon
                size={15}
                aria-hidden="true"
                className={cn(
                  'shrink-0 transition-colors',
                  isActive ? 'text-violet-600' : 'text-slate-400 group-hover:text-violet-600',
                )}
              />
              {n.label}
            </>
          )}
        </NavLink>
      ))}
    </>
  )
}
