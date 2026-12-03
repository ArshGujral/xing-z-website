import { TrendingUp } from 'lucide-react'
import { aluTracker } from '../content/site.js'
import { useGlass } from '../liquidGlass.jsx'

// Top-bar button to the aluminium rate tracker. Same tab, so it reads as part of the site.
export default function AluRatesLink({ className = '' }) {
  const glass = useGlass({ bezel: 12, bend: 9 })
  return (
    <a
      ref={glass}
      href={aluTracker}
      title="Aluminium rate tracker"
      className={`lg lg-btn relative h-11 px-4 inline-flex flex-none items-center gap-1.5 text-white text-sm font-medium whitespace-nowrap ${className}`}
    >
      <TrendingUp className="w-4 h-4" aria-hidden="true" />
      <span className="max-[374px]:sr-only">Alu rates</span>
    </a>
  )
}
