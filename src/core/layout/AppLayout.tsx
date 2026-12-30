import { Suspense, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Gem, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/core/auth';
import { label } from '@/core/types/enums';
import type { NavItem } from '@/core/types/module';
import { Badge, LoadingBlock } from '@/core/ui';
import { cn } from '@/core/utils/cn';

/**
 * The frame around every signed-in page: sidebar (built from the module registry and filtered
 * by role), top bar with the user and "Sign out", and the page content (<Outlet />).
 */
export function AppLayout({ navItems }: { navItems: NavItem[] }) {
  const { user, hasRole, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const location = useLocation();

  const visibleItems = navItems.filter((item) => !item.roles || hasRole(...item.roles));

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar: fixed on desktop, slide-over on mobile */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-900/40 md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-brand-50 transition-transform md:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <Gem className="text-gold-300" size={22} aria-hidden="true" />
            <span className="text-lg font-semibold tracking-tight">Jewellery Shop</span>
          </div>
          <button
            type="button"
            className="rounded p-1 text-brand-200 hover:bg-brand-800 md:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Main">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-brand-700 text-white' : 'text-brand-100 hover:bg-brand-800 hover:text-white',
                )
              }
            >
              <item.icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-brand-800 px-5 py-3 text-xs text-brand-300">Team UI · v0.1</div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded p-2 text-stone-600 hover:bg-stone-100 md:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-stone-900">{user?.name}</p>
              <p className="text-xs text-stone-500">{user?.email}</p>
            </div>
            {user && <Badge tone={user.role === 'ADMIN' ? 'brand' : 'neutral'}>{label(user.role)}</Badge>}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50"
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* key: reset the Suspense boundary when the page changes */}
          <Suspense key={location.pathname} fallback={<LoadingBlock />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
