import { NavLink } from 'react-router-dom';
import { LayoutGrid, BellRing, Sparkles, Server, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid },
  { to: '/servers', label: 'Servers', icon: Server },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-[220px] shrink-0 border-r border-border bg-surface flex flex-col">
      <div className="px-5 py-5 flex items-center gap-2">
        <div className="h-7 w-7 rounded-md bg-accent flex items-center justify-center">
          <span className="text-bg font-display font-bold text-sm">C</span>
        </div>
        <span className="font-display font-semibold text-text-primary">CloudViz</span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-accent/10 text-accent border border-accent/20'
                  : 'text-text-secondary hover:bg-surface2 hover:text-text-primary'
              }`
            }
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 text-xs text-text-muted border-t border-border">
        Cloud Resource Monitoring
      </div>
    </aside>
  );
}
