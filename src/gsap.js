// One place to register GSAP plugins: import gsap (and any plugin) from here, not from "gsap",
// so every component gets the same registered instance. Only the plugins in use are listed, because
// every one registered here is sent to every visitor: add the next one when something needs it.
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, CustomEase, ScrollTrigger)

export { gsap, useGSAP, CustomEase, ScrollTrigger }
