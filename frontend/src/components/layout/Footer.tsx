import { Link } from 'react-router-dom'
import { Container } from './Container'
import { Wordmark } from './Wordmark'

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/shop' },
      { label: 'Leather goods', to: '/shop/1' },
      { label: 'Ceramics', to: '/shop/2' },
      { label: 'Lighting', to: '/shop/3' },
      { label: 'Textiles', to: '/shop/4' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create an account', to: '/register' },
      { label: 'Orders', to: '/orders' },
      { label: 'Addresses', to: '/account' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-deep">
      <Container className="py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Wordmark size="lg" className="text-ink" />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
              Considered objects for the home, made in small runs by workshops we visit. Cairo.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="eyebrow mb-4">{column.title}</p>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to} className="link-underline text-[13px] text-ink-soft hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="eyebrow mb-4">Studio</p>
            <p className="text-[13px] leading-relaxed text-muted">
              14 Road 9, Maadi
              <br />
              Cairo, Egypt
              <br />
              Sunday to Thursday, 10–18
            </p>
            <a href="mailto:hello@amr.store" className="link-underline mt-3 inline-block text-[13px] text-ink-soft">
              hello@amr.store
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-[11px] uppercase tracking-[0.12em] text-muted-light sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Amr Store. All rights reserved.</p>
          <p>Prices in EGP, VAT included</p>
        </div>
      </Container>
    </footer>
  )
}
