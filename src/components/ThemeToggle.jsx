import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme.jsx'
import { useGlass } from '../liquidGlass.jsx'

// Switches between the dark and light themes; shows the theme it switches to.
export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const glass = useGlass({ bezel: 12, bend: 9 })
  const toLight = theme !== 'light'
  const label = toLight ? 'Switch to light mode' : 'Switch to dark mode'
  const icon = (shown) =>
    `absolute w-[18px] h-[18px] transition-all duration-500 ${shown ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'}`

  return (
    <button
      ref={glass}
      onClick={toggle}
      aria-label={label}
      title={label}
      className="lg lg-btn relative w-11 h-11 flex-none flex items-center justify-center text-white"
    >
      <Sun className={icon(toLight)} />
      <Moon className={icon(!toLight)} />
    </button>
  )
}
