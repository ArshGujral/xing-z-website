import { Check } from 'lucide-react'
import { useRanges } from '../ranges.js'

// Two confirmed facts under the hero buttons, so the first screen says what is sold and how it is checked.
// They sit on glass so the bright filaments passing behind never wash them out.
// The range count follows the catalogue, so it stays right when the admin panel adds or removes a line.
export default function HeroFacts() {
  const ranges = useRanges()
  const facts = [
    ranges.length ? `${ranges.length} product lines` : null,
    'Every motor tested before dispatch',
  ].filter(Boolean)
  return (
    <ul data-intro className="mt-6 sm:mt-7 liquid-glass !bg-page/55 rounded-2xl px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-x-4 gap-y-1 text-white/85 text-xs sm:text-sm">
      {facts.map((fact) => (
        <li key={fact} className="inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-accent-soft" aria-hidden="true" />
          {fact}
        </li>
      ))}
    </ul>
  )
}
