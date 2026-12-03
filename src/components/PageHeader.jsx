import { ArrowLeft, MessageCircle } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'
import AluRatesLink from './AluRatesLink.jsx'
import { brand, external, whatsappLink } from '../content/site.js'
import { useTheme } from '../theme.jsx'

// The glass bar for pages other than home: the logo back to the home page, its sections, and the quote action.
// Same metal rail and quote button as the home page's bar (Hero.jsx), so every page shares one header.
export default function PageHeader({ links = [], action = true }) {
  const { theme } = useTheme()
  const logo = theme === 'light' ? brand.logoOnLight : brand.logoSrc

  return (
    <header className="fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 px-3 sm:px-4">
      <nav className="relative">
        <div aria-hidden="true" data-solid="true" className="nav-glass liquid-glass !absolute inset-0 rounded-2xl" />
        <div className="relative flex items-center justify-between gap-6 h-14 sm:h-16 px-4 sm:px-5 md:px-8 lg:px-10">
          <a href="./" aria-label={`${brand.name} home`} className="flex items-center gap-3 group">
            <ArrowLeft className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
            <img src={logo} alt={brand.name} width="873" height="357" className="h-9 sm:h-10 w-auto" />
          </a>

          {links.length > 0 && (
            <div className="metal-rail hidden lg:flex items-center gap-0.5 p-1 rounded-[14px]">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="metal-seg flex items-center h-8 px-3 rounded-[10px] text-[0.7rem] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 sm:gap-3">
            <AluRatesLink />
            <ThemeToggle />
            {action && (
              <a
                href={whatsappLink()}
                {...external}
                className="metal-btn hidden sm:inline-flex items-center gap-2 h-10 rounded-[14px] px-4 text-[0.7rem] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Get a quote
              </a>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
