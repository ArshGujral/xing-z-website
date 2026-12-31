import { container } from './SectionHeading.jsx'
import { stats } from '../content/site.js'

// Figures still marked XX are placeholders. Only `npm run dev` shows them, so the gaps stay in the owner's sight and
// never reach a customer; each figure appears on the live site as soon as its real value is in site.js.
const shown = import.meta.env.DEV ? stats : stats.filter((stat) => !/X/.test(stat.value))

const COLUMNS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-1 sm:grid-cols-3' }

export default function TrustStrip() {
  if (!shown.length) return null
  return (
    <section aria-label="Xing-Z in numbers" className="border-y border-white/10 bg-page-2">
      <div className={container}>
        {/* Every cell draws its left and top line one pixel out; the clip hides the outer ones, whatever the count */}
        <div data-reveal="stagger" className={`grid overflow-hidden ${COLUMNS[shown.length] ?? 'grid-cols-2 md:grid-cols-4'}`}>
          {shown.map((stat) => (
            <div key={stat.label} className="-ml-px -mt-px border-l border-t border-white/10 py-8 md:py-10 px-3 md:px-8 text-center md:text-left">
              <div className="text-accent-gradient text-2xl sm:text-3xl lg:text-4xl font-medium tracking-[-0.02em] whitespace-nowrap">
                {stat.value}
              </div>
              <div className="mt-2 text-white/60 text-xs sm:text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
