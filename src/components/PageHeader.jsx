import { ArrowLeft, MessageCircle } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'
import AluRatesLink from './AluRatesLink.jsx'
import { brand, external, whatsappLink } from '../content/site.js'
import { useTheme } from '../theme.jsx'
import { GlassLayer } from '../liquidGlass.jsx'

// The bar for pages other than home: the logo back to the home page, its sections, and the quote action.
// The same floating Liquid Glass capsules as the home page's bar (Hero.jsx), so every page shares one header.
export default function PageHeader({ links = [], action = true }) {
  const { theme } = useTheme()
  const logo = theme === 'light' ? brand.logoOnLight : brand.logoSrc

  return (
    <header className="fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 px-3 sm:px-4 pointer-events-none">
      <nav className="relative flex items-center justify-between gap-3 h-14 sm:h-16">
        <a href="./" aria-label={`${brand.name} home`} className="relative h-full flex items-center gap-2.5 px-4 sm:px-5 group pointer-events-auto">
          <GlassLayer className="rounded-full" />
          <ArrowLeft className="relative w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
          <img src={logo} alt={brand.name} width="873" height="357" className="relative h-9 sm:h-10 w-auto" />
        </a>

        {links.length > 0 && (
          <div className="relative hidden lg:flex items-center gap-0.5 p-1.5 rounded-full pointer-events-auto">
            <GlassLayer className="rounded-full" />
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="metal-seg relative flex items-center h-9 px-3.5 rounded-full text-[0.7rem] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 pointer-events-auto">
          <AluRatesLink />
          <ThemeToggle />
          {action && (
            <a
              href={whatsappLink()}
              {...external}
              className="metal-btn hidden sm:inline-flex items-center gap-2 h-11 rounded-full px-5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Get a quote
            </a>
          )}
        </div>
      </nav>
    </header>
  )
}
