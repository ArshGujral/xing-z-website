import { TrendingUp } from 'lucide-react'
import { aluTracker } from '../content/site.js'

// Top-bar button to the aluminium rate tracker. Same tab, so it reads as part of the site.
export default function AluRatesLink({ className = '' }) {
  return (
    <a
      href={aluTracker}
      title="Aluminium rate tracker"
      className={`liquid-glass h-10 rounded-[14px] px-3.5 inline-flex flex-none items-center gap-1.5 text-white text-sm font-medium whitespace-nowrap hover:bg-white/10 transition-colors ${className}`}
    >
      <TrendingUp className="w-4 h-4" aria-hidden="true" />
      <span className="max-[374px]:sr-only">Alu rates</span>
    </a>
  )
}
