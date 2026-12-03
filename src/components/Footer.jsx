import { FileText, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useRef } from 'react'
import XingZLogo from './XingZLogo.jsx'
import { container } from './SectionHeading.jsx'
import { brand, contact, external, footerLinks, whatsappLink } from '../content/site.js'
import { rangeLinks, useRanges } from '../ranges.js'

export default function Footer() {
  // The Range column follows the admin catalogue, like the nav menu and the range cards.
  const ranges = useRanges()
  const columns = footerLinks.map((column) => (column.title === 'Range' ? { ...column, links: rangeLinks(ranges) } : column))

  const details = [
    { icon: MapPin, content: contact.address.map((line) => <span key={line} className="block">{line}</span>) },
    { icon: Phone, content: contact.phone, href: `tel:${contact.phone.replace(/\s/g, '')}` },
    { icon: MessageCircle, content: 'Chat on WhatsApp', href: whatsappLink(), external: true },
    { icon: Mail, content: contact.email, href: `mailto:${contact.email}` },
    { icon: FileText, content: `GSTIN: ${contact.gstin}` },
  ]

  const footerRef = useRef(null)
  const innerRef = useRef(null)
  useFooterReveal(footerRef, innerRef)

  return (
    <footer ref={footerRef} id="contact" className="border-t border-white/10 bg-page-3 max-xl:pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
      <div ref={innerRef} className="origin-bottom will-change-[opacity,transform,filter]">
        <div className={`${container} py-14 md:py-20 grid gap-12 lg:grid-cols-[1.2fr_2fr]`}>
          <div>
            <XingZLogo />
            <p className="mt-4 max-w-xs text-white/60 text-sm leading-relaxed">{brand.claim.join(' ')}</p>
            <ul className="mt-6 space-y-3 text-sm text-white/70">
              {details.map(({ icon: Icon, content, href, external: isExternal }, i) => (
                <li key={i} className="flex gap-3">
                  <Icon className="w-4 h-4 mt-0.5 flex-none text-accent" />
                  {href ? (
                    <a href={href} {...(isExternal ? external : {})} className="py-3 -my-3 sm:py-0 sm:my-0 hover:text-white transition-colors">
                      {content}
                    </a>
                  ) : (
                    <span>{content}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-white text-sm font-medium">{column.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} {...(link.external ? external : {})} className="text-white/60 hover:text-white text-sm transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className={`${container} pt-6 pb-24 sm:pb-6 text-xs text-white/60`}>
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}

// After motion.dev's footer reveal: the footer's contents wait under the page (held at the bottom of the screen, behind
// <main>) and, as the page scrolls off them, fade in, grow to full size and come into focus. The footer itself stays in
// the normal flow, so #contact links land on it. A footer taller than the screen can't wait under it, so it scrolls in
// normally, with the same fade. Reduced motion: shown as it is.
function useFooterReveal(footerRef, innerRef) {
  useEffect(() => {
    const footer = footerRef.current
    const inner = innerRef.current
    const page = footer?.previousElementSibling
    if (!footer || !inner || !page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0

    const paint = () => {
      frame = 0
      const h = footer.offsetHeight
      let shown = Math.min(1, Math.max(0, (window.innerHeight - page.getBoundingClientRect().bottom) / h))
      if (shown > 0.995) shown = 1
      const e = 1 - Math.pow(1 - shown, 2) // ease out: most of the change happens early
      const held = h <= window.innerHeight - 40 ? -(1 - shown) * h : 0 // keeps the contents still while the page uncovers them
      inner.style.opacity = String(0.15 + 0.85 * e)
      inner.style.transform = `translateY(${held.toFixed(1)}px) scale(${(0.92 + 0.08 * e).toFixed(4)})`
      inner.style.filter = e > 0.995 ? 'none' : `blur(${((1 - e) * 8).toFixed(2)}px)` // crisp text once it's all there
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint) }

    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [footerRef, innerRef])
}
