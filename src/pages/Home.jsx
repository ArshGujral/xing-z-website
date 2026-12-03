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
      <main ref={mainRef}>
        <TrustStrip />
        <RangeGrid />
        <ConfiguratorTeaser />
        <WhyXingZ />
        <InsideTheMotor />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
