import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Wordmark } from './Wordmark'

const links = [
  { to: '/admin', label: 'Overview', end: true, adminOnly: false },
  { to: '/admin/products', label: 'Products', adminOnly: false },
  { to: '/admin/categories', label: 'Categories', adminOnly: false },
  { to: '/admin/orders', label: 'Orders', adminOnly: false },
  { to: '/admin/promotions', label: 'Promotions', adminOnly: true },
  { to: '/admin/users', label: 'Users & roles', adminOnly: true },
]

export function AdminLayout() {
  const { account, isAdmin, logout } = useAuth()

  return (
    <div className="min-h-screen bg-paper-deep">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="border-b border-line bg-paper lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-6 lg:py-7">
            <Link to="/admin" className="text-ink" aria-label="Amr Store, admin">
              <Wordmark size="sm" />
            </Link>
            <p className="eyebrow mt-1 hidden lg:block">Studio admin</p>
            <Link to="/" className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink lg:mt-4 lg:block">
              View store
            </Link>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-0 lg:px-3 lg:pb-8">
            {links
              .filter((link) => !link.adminOnly || isAdmin)
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap px-3 py-2.5 text-[12px] uppercase tracking-[0.1em] transition-colors lg:border-l-2 ${
                      isActive
                        ? 'text-ink lg:border-clay lg:bg-paper-deep'
                        : 'text-muted hover:text-ink lg:border-transparent'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
          </nav>

          <div className="hidden border-t border-line px-6 py-5 lg:block">
            <p className="text-[13px] text-ink">{account?.userName}</p>
            <p className="eyebrow mt-1">{isAdmin ? 'Administrator' : 'Seller'}</p>
            <button
              type="button"
              onClick={logout}
              className="mt-3 text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
            >
              Sign out
            </button>
          </div>
        </aside>

        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
