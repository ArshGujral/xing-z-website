import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, Box } from 'lucide-react'
import SectionHeading, { container } from './SectionHeading.jsx'
import PreviewStatus from './PreviewStatus.jsx'
import { asset, categories, external, pages, whatsappLink } from '../content/site.js'
import { loadCatalogue, productsOf, quoteMessage } from '../catalogue.js'

const ModelViewer = lazy(() => import('./ModelViewer.jsx'))
const EXHAUST_FAMILY = 'exhaust'
const MARUTI_996_CODE = '996 (1 14)(M)'
// The exhaust motor photo shows until the 3D model is ready, and stays if the device can't draw it.
const EXHAUST_PHOTO = categories.find((category) => category.family === EXHAUST_FAMILY)?.image

function StagePhoto() {
  return (
    <img
      src={EXHAUST_PHOTO}
      alt="Xing-Z exhaust motor"
      width="476"
      height="900"
      className="absolute inset-0 w-full h-full object-contain p-5 sm:p-14 drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)] light:drop-shadow-[0_18px_24px_rgba(20,70,62,0.2)]"
    />
  )
}

export default function ConfiguratorTeaser() {
  const stageRef = useRef(null)
  const [nearStage, setNearStage] = useState(false)
  const [featured, setFeatured] = useState()

  useEffect(() => {
    let active = true
    loadCatalogue()
      .then((catalogue) => {
        const family = catalogue.families.find((entry) => entry.id === EXHAUST_FAMILY)
        const products = productsOf(catalogue, EXHAUST_FAMILY)
        const product = products.find(({ code }) => code === MARUTI_996_CODE)
          ?? products.find(({ name }) => /^996\b/.test(name))
        if (active) setFeatured(family && product ? { family, product } : null)
      })
      .catch(() => {
        if (active) setFeatured(null)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNearStage(true)
      observer.disconnect()
    }, { rootMargin: '300px 0px' })
    observer.observe(stageRef.current)
    return () => observer.disconnect()
  }, [])

  const product = featured?.product
  const name = product?.name ?? '996 Exhaust'
  const configuratorHref = asset(pages.configurator + (product ? `?code=${encodeURIComponent(product.code)}` : ''))

  return (
    <section id="configurator" className="pt-24 pb-20 md:py-28 lg:pt-24 border-t border-white/5">
      <div className={`${container} grid gap-12 lg:gap-16 lg:grid-cols-2 items-center`}>
        <div data-reveal="stagger">
          <SectionHeading
            eyebrow="3D configurator"
            title="Explore our range in 3D."
            intro="View motors and pumps from every angle, choose your options, and request a quote on WhatsApp."
          />
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={whatsappLink(product ? quoteMessage(product, []) : "Hi Xing-Z, I'd like a quote for a 996 Exhaust motor.")}
              {...external}
              className="btn btn-primary"
            >
              Quote the 996 Exhaust
            </a>
            <a
              href={asset(pages.configurator)}
              className="btn btn-glass liquid-glass"
            >
              Explore 3D models
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div data-reveal className="min-w-0 rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_35%,rgba(34,151,132,0.16),rgba(255,255,255,0.02)_65%)] p-5 sm:p-8">
          <p className="flex items-center gap-1.5 text-xs text-white/60">
            <Box className="w-3.5 h-3.5" aria-hidden="true" />
            <a href={configuratorHref} className="hover:text-white underline-offset-4 hover:underline">{name}</a>
          </p>
          <div ref={stageRef} className="relative mt-2 aspect-square sm:aspect-[4/3] md:aspect-[3/2] max-h-[25rem] overflow-hidden rounded-2xl">
            {product && nearStage ? (
              <Suspense fallback={EXHAUST_PHOTO ? <StagePhoto /> : <PreviewStatus />}>
                <ModelViewer modelId={featured.family.model} product={product} photo={EXHAUST_PHOTO} alt={`Xing-Z ${name}`} preview />
              </Suspense>
            ) : EXHAUST_PHOTO ? <StagePhoto /> : <PreviewStatus unavailable={featured === null} />}
          </div>
        </div>
      </div>
    </section>
  )
}
