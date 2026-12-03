import { ArrowUpRight } from 'lucide-react'
import Motor from './Motor.jsx'
import SectionHeading, { container } from './SectionHeading.jsx'
import { asset, external, pages, whatsappLink } from '../content/site.js'
import { countWord, useRanges } from '../ranges.js'

function RangeCard({ category }) {
  const href = category.productCode
    ? asset(`${pages.configurator}?code=${encodeURIComponent(category.productCode)}`)
    : undefined
  const Preview = href ? 'a' : 'div'
  return (
    <article
      id={category.slug}
      className="group relative rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden scroll-mt-24 transition-colors hover:border-[#229784]/50"
    >
      <Preview
        href={href}
        aria-label={href ? `Configure ${category.name}` : undefined}
        className={`block relative aspect-[4/3] bg-[radial-gradient(ellipse_at_50%_62%,rgba(34,151,132,0.2),transparent_65%)] ${
          href ? 'focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent' : ''
        }`}
      >
        {category.image ? (
          <>
            {/* Spotlight and floor shadow so black housings read against the dark card */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_50%_45%,rgba(255,226,206,0.13),transparent_70%)]" />
            <div className="absolute left-1/2 bottom-[7%] -translate-x-1/2 w-1/2 h-5 rounded-[50%] bg-black/80 light:bg-black/25 blur-md" />
            <img
              src={category.image}
              alt={category.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain px-6 pt-6 pb-5 transition-transform duration-500 group-hover:scale-[1.04] drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)] light:drop-shadow-[0_12px_16px_rgba(70,40,20,0.22)]"
            />
          </>
        ) : (
          <Motor
            {...category.motor}
            className="absolute inset-0 w-full h-full p-6 sm:p-8 transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
      </Preview>
      <div className="p-5 sm:p-6 border-t border-white/5">
        <h3 className="text-white text-lg font-medium tracking-tight">{category.name}</h3>
        <p className="mt-1.5 text-white/60 text-sm leading-relaxed">{category.use}</p>
        <a
          href={whatsappLink(`Hi Xing-Z, please share prices for your ${category.name.toLowerCase()}.`)}
          {...external}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hi transition-colors"
        >
          Get prices on WhatsApp
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </article>
  )
}

export default function RangeGrid() {
  const ranges = useRanges()
  return (
    <section id="range" className="pt-24 pb-20 md:py-28">
      <div className={container}>
        <div data-reveal="stagger" className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionHeading
            eyebrow="The range"
            title={`${countWord(ranges.length)} product line${ranges.length === 1 ? '' : 's'}.`}
            muted="One standard of build."
            intro="From high-speed motors to submersible pumps. Pick a category and we'll send models, sizes and prices on WhatsApp."
          />
          <a
            href={whatsappLink('Hi Xing-Z, please send me your full catalogue.')}
            {...external}
            className="liquid-glass self-start md:self-auto rounded-2xl px-5 py-2.5 text-white text-sm font-medium whitespace-nowrap hover:bg-white/10 transition-colors"
          >
            Get the catalogue
          </a>
        </div>

        <div data-reveal="stagger" className="mt-12 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ranges.map((category) => (
            <RangeCard key={category.slug} category={category} />
          ))}
        </div>
      </div>
    </section>
  )
}
