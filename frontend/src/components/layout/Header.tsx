import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { productCategoryApi } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import type { CategoryNode } from '../../types'
import { Container } from './Container'

export function Header() {
  const { account, isStaff, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let cancelled = false
    productCategoryApi
      .tree()
      .then((tree) => {
        if (!cancelled) setCategories(tree)
      })
      .catch(() => setCategories([]))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const query = term.trim()
    if (!query) return
    setSearchOpen(false)
    setMenuOpen(false)
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `link-underline text-[12px] uppercase tracking-[0.14em] transition-colors ${
      isActive ? 'text-clay' : 'text-ink hover:text-clay'
    }`

  return (
    <>
      <div className="bg-ink text-paper">
        <Container>
          <p className="py-2 text-center text-[9px] uppercase tracking-[0.18em] text-paper/80 sm:text-[10px] sm:tracking-[0.2em]">
            <span className="sm:hidden">Free delivery over EGP 2,500</span>
            <span className="hidden sm:inline">Complimentary delivery on orders over EGP 2,500 · Cairo, next day</span>
          </p>
        </Container>
      </div>

      <header
        className={`sticky top-0 z-40 border-b bg-paper/92 backdrop-blur-md transition-colors ${
          scrolled ? 'border-line' : 'border-transparent'
        }`}
      >
        <Container>
          <div className="flex h-16 items-center justify-between gap-4 md:h-20">
            <div className="flex items-center gap-3 md:hidden">
              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
                className="text-ink"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>
            </div>

            <Link to="/" className="flex items-baseline gap-2">
              <span className="font-display text-[26px] tracking-[0.24em] text-ink md:text-[28px]">NOUR</span>
            </Link>

            <nav className="hidden items-center gap-7 md:flex">
              <NavLink to="/shop" className={navLink} end>
                Shop all
              </NavLink>
              {categories.slice(0, 4).map((category) => (
                <NavLink key={category.id} to={`/shop/${category.id}`} className={navLink}>
                  {category.categoryName}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Search"
                onClick={() => setSearchOpen((open) => !open)}
                className="text-ink transition-colors hover:text-clay"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M16 16l4.5 4.5" />
                </svg>
              </button>

              {isStaff && (
                <Link
                  to="/admin"
                  className="hidden text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink sm:block"
                >
                  Admin
                </Link>
              )}

              <Link
                to={account ? '/account' : '/login'}
                aria-label={account ? 'Account' : 'Sign in'}
                className="text-ink transition-colors hover:text-clay"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="8.5" r="3.6" />
                  <path d="M4.8 20c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4" />
                </svg>
              </Link>

              <Link to="/cart" className="relative text-ink transition-colors hover:text-clay" aria-label="Bag">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 8h12l-1 12H7L6 8z" />
                  <path d="M9.2 8V6.4a2.8 2.8 0 0 1 5.6 0V8" />
                </svg>
                {count > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] font-medium text-paper tabular-nums">
                    {count}
                  </span>
                )}
              </Link>

              {account && (
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                  className="hidden text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink sm:block"
                >
                  Sign out
                </button>
              )}
            </div>
          </div>

          {searchOpen && (
            <form onSubmit={submitSearch} className="border-t border-line py-4">
              <div className="flex items-center gap-3">
                <input
                  autoFocus
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Search for a tote, a vase, a throw…"
                  className="w-full border-b border-line-strong bg-transparent pb-2 text-[15px] outline-none placeholder:text-muted-light focus:border-ink"
                />
                <button type="submit" className="text-[11px] uppercase tracking-[0.14em] text-ink">
                  Search
                </button>
              </div>
            </form>
          )}
        </Container>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-paper md:hidden">
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <span className="font-display text-[22px] tracking-[0.24em]">NOUR</span>
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <nav className="flex flex-col px-5 py-6">
            <Link to="/shop" onClick={() => setMenuOpen(false)} className="border-b border-line py-4 font-display text-[24px]">
              Shop all
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/shop/${category.id}`}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line py-4 font-display text-[24px]"
              >
                {category.categoryName}
              </Link>
            ))}
            <Link to="/orders" onClick={() => setMenuOpen(false)} className="border-b border-line py-4 text-[13px] uppercase tracking-[0.12em]">
              Orders
            </Link>
            <Link to="/account" onClick={() => setMenuOpen(false)} className="border-b border-line py-4 text-[13px] uppercase tracking-[0.12em]">
              Account
            </Link>
            {isStaff && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="border-b border-line py-4 text-[13px] uppercase tracking-[0.12em]">
                Admin
              </Link>
            )}
            {account ? (
              <button
                type="button"
                onClick={() => {
                  logout()
                  setMenuOpen(false)
                  navigate('/')
                }}
                className="py-4 text-left text-[13px] uppercase tracking-[0.12em] text-muted"
              >
                Sign out
              </button>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="py-4 text-[13px] uppercase tracking-[0.12em]">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  )
}
