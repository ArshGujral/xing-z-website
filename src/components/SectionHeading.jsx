export const container = 'max-w-7xl mx-auto px-5 sm:px-6 md:px-12 lg:px-16'

// Extra props (data-reveal) pass through to the wrapper.
export default function SectionHeading({ eyebrow, title, muted, intro, center = false, ...rest }) {
  return (
    <div {...rest} className={center ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      <p className="text-accent text-xs sm:text-sm font-medium uppercase tracking-[0.18em]">{eyebrow}</p>
      <h2 className="mt-4 text-white text-[1.65rem] sm:text-3xl md:text-4xl lg:text-[2.75rem] leading-[1.08] tracking-[-0.02em] text-balance">
        {title} {muted && <span className="text-white/60">{muted}</span>}
      </h2>
      {intro && (
        <p
          className={`mt-5 max-w-xl text-white/70 text-sm sm:text-base md:text-lg leading-relaxed ${
            center ? 'mx-auto' : ''
          }`}
        >
          {intro}
        </p>
      )}
    </div>
  )
}
