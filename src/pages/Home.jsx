import Hero from '../components/Hero.jsx'
import TrustStrip from '../components/TrustStrip.jsx'
import RangeGrid from '../components/RangeGrid.jsx'
import ConfiguratorTeaser from '../components/ConfiguratorTeaser.jsx'
import WhyXingZ from '../components/WhyXingZ.jsx'
import InsideTheMotor from '../components/InsideTheMotor.jsx'
import FinalCta from '../components/FinalCta.jsx'
import Footer from '../components/Footer.jsx'
import WhatsAppFab from '../components/WhatsAppFab.jsx'
import { useRef } from 'react'
import { useSmoothWheelScroll } from '../useSmoothWheelScroll.js'
import { useScrollReveal } from '../useScrollReveal.js'

export default function Home() {
  const mainRef = useRef(null)
  useSmoothWheelScroll()
  useScrollReveal(mainRef)
  return (
    <>
      <Hero />
      {/* Opaque and above the footer, so scrolling past its end uncovers the footer underneath (Footer.jsx) */}
      <main ref={mainRef} className="relative z-[1] bg-page shadow-[0_24px_48px_-12px_rgb(0_0_0/0.3)]">
        <TrustStrip />
        <RangeGrid />
        <ConfiguratorTeaser />
        <WhyXingZ />
        <InsideTheMotor />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFab className="max-xl:hidden" />
    </>
  )
}
