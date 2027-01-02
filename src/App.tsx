import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { content } from './content'
import { useImageUrl } from './drive'
import { useSheetStats } from './stats'
import Showcase, { Artwork } from './Showcase'
import TeamPage from './TeamPage'
import { Arrow, Footer, Mark, StatIcon, code, inset } from './ui'

export const TEAM_HASH = '#/about-the-team'
const navigation = [
  ['Our Work', '#work', 'work'],
  ['About', '#about', 'about'],
  ['Showcase', '#showcase', 'showcase'],
  ['Team', TEAM_HASH, '/about-the-team'],
  ['Volunteer', '#volunteer', 'volunteer'],
  ['Donate', '#donate', 'donate'],
] as const

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

function Navigation({ isTeam }: { isTeam: boolean }) {
  const [open, setOpen] = useState(false)
  const [light, setLight] = useState(false)
  const [current, setCurrent] = useState(() => window.location.hash.slice(1) || 'home')
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const update = () => setCurrent(window.location.hash.slice(1) || 'home')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    const update = () => {
      setLight(['about', 'need', 'donate'].some((id) => {
        const bounds = document.getElementById(id)?.getBoundingClientRect()
        return bounds && bounds.top <= 55 && bounds.bottom > 55
      }))
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [isTeam])
  const tone = isTeam || light ? 'bg-cream text-navy' : 'bg-navy text-cream'
  return <header className={`sticky top-0 z-40 transition-colors duration-300 ${tone}`} onKeyDown={(e) => { if (open && e.key === 'Escape') { setOpen(false); menu.current?.focus() } }}>
    <div className="mx-auto flex h-[62px] max-w-[1800px] items-center justify-between gap-3 px-5 sm:px-8 md:h-[72px]">
      <a href="#home" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center gap-1.5" aria-label="Project Catalyst home"><Mark className="size-9" /><span className="font-display text-[17px] leading-[.86] font-semibold tracking-[-.07em]">Project<br />Catalyst</span></a>
      <button ref={menu} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm md:hidden" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}<span aria-hidden="true">{open ? '−' : '+'}</span></button>
      <nav id="site-nav" aria-label="Main navigation" className={`${open ? 'flex' : 'hidden'} ${tone} absolute inset-x-0 top-full flex-col gap-0.5 px-5 py-3 shadow-xl md:static md:flex md:flex-row md:items-center md:gap-4 md:bg-transparent md:p-0 md:shadow-none lg:gap-8`}>
        {navigation.map(([label, href, id]) => <a key={id} href={href} onClick={() => {
          if (open) {
            setOpen(false)
            if (!id.startsWith('/')) requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }))
          }
        }} aria-current={current === id ? 'location' : undefined} className="inline-flex min-h-11 items-center text-sm font-medium hover:underline hover:underline-offset-6">
          {label}
        </a>)}
        <a href="#contact" onClick={() => setOpen(false)} className={`inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${isTeam || light ? 'bg-navy text-cream hover:bg-[#365891]' : 'bg-cream text-navy hover:bg-powder'}`}>Get in touch <Arrow direction="diagonal" className="size-4" /></a>
      </nav>
    </div>
  </header>
}

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, -55])
  return <section ref={ref} aria-labelledby="hero-title" className="relative isolate min-h-[calc(100svh-62px)] overflow-hidden bg-navy pb-10 text-cream md:min-h-[calc(100svh-72px)] md:pb-14">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[10%] -z-10 h-[62%] bg-[radial-gradient(ellipse_at_center,#4f71b949,transparent_66%)]" />
    <motion.div style={{ y: reduced ? 0 : y }}>
      <div className="mx-auto max-w-[1600px] px-5 pt-7 sm:px-10 md:pt-[clamp(45px,9svh,105px)] md:text-center lg:px-[5.55%]">
        <h1 id="hero-title" className="font-editorial text-[clamp(2.15rem,8.7vw,4.1rem)] leading-[1.03] font-normal tracking-[.035em] uppercase md:text-[clamp(3.45rem,5.7vw,6rem)]">Project Catalyst.</h1>
      </div>
      <Showcase />
      <div className="mx-auto mt-7 grid max-w-[1600px] items-start gap-7 px-5 sm:px-10 md:mt-10 md:grid-cols-[.9fr_1.1fr] md:gap-[9%] lg:px-[5.55%]">
        <div>
          <p className="max-w-[410px] text-base leading-relaxed text-cool md:text-lg">{content.tagline}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="#work" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 text-sm font-medium text-navy transition-colors hover:bg-powder"><span aria-hidden="true" className="size-1.5 rounded-full bg-royal" /> Explore our work <Arrow direction="diagonal" className="size-4" /></a>
            <a href="#contact" className="inline-flex min-h-11 items-center rounded-full border border-cream/45 px-4 text-sm font-medium transition-colors hover:bg-cream hover:text-navy">Get in touch</a>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 border-t border-powder/35 pt-3 md:mt-1 md:gap-5">
          {content.work.map((item, index) => <a key={item.title} href={`#focus-${index}`} className="min-h-11 text-sm leading-tight text-cool hover:underline hover:underline-offset-4"><strong className="mb-1.5 block font-mono text-lg font-normal text-powder md:text-2xl">0{index + 1}</strong>{item.title}</a>)}
        </div>
      </div>
    </motion.div>
  </section>
}

type FigurePart = { text: string; value?: number; decimals?: number; grouped?: boolean }

/** Split a figure like `18.72%`, `0/2` or `1,250+` into numbers and the text around them. */
function parseFigure(figure: string): FigurePart[] {
  const parts: FigurePart[] = []
  let last = 0
  for (const match of figure.matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    const index = match.index ?? 0
    if (index > last) parts.push({ text: figure.slice(last, index) })
    const raw = match[0]
    parts.push({ text: raw, value: Number(raw.replace(/,/g, '')), decimals: raw.includes('.') ? raw.split('.')[1].length : 0, grouped: raw.includes(',') })
    last = index + raw.length
  }
  if (last < figure.length) parts.push({ text: figure.slice(last) })
  return parts
}

function formatNumber(value: number, decimals: number, grouped: boolean) {
  const text = value.toFixed(decimals)
  if (!grouped) return text
  const [whole, fraction] = text.split('.')
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? `.${fraction}` : '')
}

/** Show a figure that counts up from zero when it first scrolls into view. */
function CountUp({ figure, play, reduced }: { figure: string; play: boolean; reduced: boolean }) {
  const parts = parseFigure(figure)
  const target = parts.map((part) => part.value ?? 0)
  const targetKey = target.join('|')
  const shown = useRef<number[]>(parts.map((part) => (reduced ? part.value ?? 0 : 0)))
  const [current, setCurrent] = useState<number[]>(shown.current)
  const frame = useRef(0)
  const started = useRef(reduced)

  useEffect(() => {
    if (reduced) {
      shown.current = target
      setCurrent(target)
      return
    }
    if (!play) return
    const from = [...shown.current]
    const first = !started.current
    started.current = true
    const start = performance.now()
    const duration = first ? 1500 : 800
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = target.map((value, index) => (from[index] ?? 0) + (value - (from[index] ?? 0)) * eased)
      shown.current = next
      setCurrent(next)
      if (progress < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [play, reduced, targetKey])

  const text = parts.map((part, index) => part.value === undefined ? part.text : formatNumber(current[index] ?? 0, part.decimals ?? 0, part.grouped ?? false)).join('')
  return <span aria-hidden="true">{text}</span>
}

/** The need: figures that count up and stay in step with the Google Sheet. */
function Need() {
  const items = useSheetStats()
  const reduced = useReducedMotion()
  const grid = useRef<HTMLDivElement>(null)
  const inView = useInView(grid, { once: true, amount: 0.3 })
  const columns = items.length === 2 || items.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'
  return <section id="need" tabIndex={-1} aria-labelledby="need-title" className="scroll-mt-[72px] border-t border-navy/15 bg-cream text-navy">
    <div className={`${inset} py-16 md:py-24`}>
      <div className="text-center">
        <p className={`${code} text-navy/70`}>{content.stats.label}</p>
        <h2 id="need-title" className="mt-4 font-editorial text-[clamp(2.6rem,6vw,6rem)] leading-[.95] font-normal tracking-tight">{content.stats.title}</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-navy/70">{content.stats.subtitle}</p>
      </div>
      <div ref={grid} className={`mt-12 grid justify-items-center gap-12 md:mt-16 md:gap-8 lg:gap-14 ${columns}`}>
        {items.map((item, index) => <motion.article key={item.label} initial={reduced ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: .5, delay: index * .08 }} className="flex w-full max-w-sm flex-col items-center text-center">
          <StatIcon name={item.icon} className="size-11 text-navy/70" />
          <p className="mt-5 font-editorial text-[clamp(2.8rem,5vw,4.75rem)] leading-none font-normal tracking-tight text-navy">
            <span className="sr-only">{item.figure}</span>
            <CountUp figure={item.figure} play={inView} reduced={Boolean(reduced)} />
          </p>
          <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{item.label}</h3>
          {item.description && <p className="mt-3 text-base leading-relaxed text-navy/70">{item.description}</p>}
        </motion.article>)}
      </div>
    </div>
  </section>
}

function Work() {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const photoSrc = useImageUrl(content.workPhoto.image)
  const [photoFailed, setPhotoFailed] = useState(false)
  useEffect(() => setPhotoFailed(false), [photoSrc])
  useEffect(() => {
    const sync = () => {
      const match = window.location.hash.match(/^#focus-(\d+)$/)
      if (match && content.work[Number(match[1])]) setActive(Number(match[1]))
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return <section id="work" tabIndex={-1} className="scroll-mt-[72px] bg-navy text-cream">
    <div className={`${inset} relative isolate overflow-hidden border-t border-powder/30 py-16 md:py-28`}>
      <p className={`${code} text-powder`}>[ 03 ] / Focus areas</p>
      <h2 className="mt-4 mb-8 font-editorial text-[clamp(3rem,7vw,7.5rem)] leading-[.9] font-normal tracking-tight md:mb-14">Our work.</h2>
      <div className="grid gap-6 md:grid-cols-[.9fr_1.1fr] md:items-center md:gap-14">
        <div className="border-b border-powder/35">
          {content.work.map((item, index) => <div id={`focus-${index}`} key={item.title} className="scroll-mt-24 border-t border-powder/35">
            <button type="button" onClick={() => setActive(index)} aria-expanded={active === index} aria-controls={`work-copy-${index}`} className="group grid min-h-[70px] w-full cursor-pointer grid-cols-[2rem_1fr_auto] items-center gap-2 py-3 text-left hover:text-powder">
              <span className="font-mono text-sm text-powder">0{index + 1}</span><span className="font-display text-[clamp(1.25rem,3vw,2.5rem)] leading-tight tracking-tight">{item.title}</span><span className="grid size-11 place-items-center rounded-full border border-powder/45 text-xl" aria-hidden="true">{active === index ? '−' : '+'}</span>
            </button>
            <div id={`work-copy-${index}`} hidden={active !== index} className="max-w-2xl pb-5 pl-10 text-base leading-relaxed text-cool">
              <p>{item.description}</p>
              {item.goal && <p className="mt-3"><strong className="font-medium text-cream">Our goal:</strong> {item.goal}</p>}
              {item.details && <><p className="mt-3 font-medium text-cream">{item.detailsTitle}</p><ul className="mt-1 list-disc space-y-1 pl-5">{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></>}
              {item.note && <p className="mt-3">{item.note}</p>}
              {item.cta && <p className="mt-4 font-medium text-cream">{item.cta}</p>}
              {item.link && <a href={item.link.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 text-sm font-medium text-navy transition-colors hover:bg-powder">{item.link.label} <Arrow className="size-4" /></a>}
              {item.questions && <p className="mt-2"><a href="#contact" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-powder">{item.questions} <Arrow direction="diagonal" className="ml-1 size-3.5" /></a></p>}
            </div>
          </div>)}
        </div>
        <motion.div key={active} initial={reduced ? false : { opacity: .55, y: 8 }} animate={{ opacity: 1, y: 0 }} className={photoSrc && !photoFailed ? "relative aspect-[1.6] bg-cream" : "relative aspect-[1.6] overflow-hidden rounded-xl border border-powder/45"}>
          {photoSrc && !photoFailed
            ? <img src={photoSrc} alt={content.workPhoto.alt} draggable={false} onError={() => setPhotoFailed(true)} className="size-full object-contain p-8" />
            : <><Artwork variant={active * 2 + 1} /><span aria-hidden="true" className="absolute right-3 bottom-3 rounded-full bg-navy px-3 py-1 font-mono text-xs text-cream">FIG. 0{active + 1}</span></>}
        </motion.div>
      </div>
    </div>
  </section>
}

/** Photo for the About section. */
function AboutPhoto() {
  const photoSrc = useImageUrl(content.aboutPhoto.image)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [photoSrc])
  return <div className="aspect-[1.55] overflow-hidden rounded-xl border border-navy/25">
    {photoSrc && !failed
      ? <img src={photoSrc} alt={content.aboutPhoto.alt} draggable={false} onError={() => setFailed(true)} className="size-full object-cover" />
      : <Artwork variant={1} />}
  </div>
}

function ActionLink({ url, label, unavailable, dark = false }: { url: string; label: string; unavailable: string; dark?: boolean }) {
  const pill = `inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${dark ? 'bg-navy text-cream' : 'bg-cream text-navy'}`
  return url ? <a href={url} className={`${pill} ${dark ? 'hover:bg-[#365891]' : 'hover:bg-powder'}`}>{label} <Arrow className="size-4" /></a> : (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" disabled className={`${pill} cursor-not-allowed`}>{label} <Arrow className="size-4" /></button>
      <span className="text-sm">{unavailable}</span>
    </div>
  )
}

function Participation() {
  const reduced = useReducedMotion()
  const [qrFailed, setQrFailed] = useState(false)
  const qrSrc = useImageUrl(content.donations.qrImage)
  const reveal = { initial: reduced ? false as const : { y: 12 }, whileInView: { y: 0 }, viewport: { once: true, amount: .25 }, transition: { duration: .45 } }
  return <>
    <section id="volunteer" tabIndex={-1} aria-labelledby="volunteer-title" className="scroll-mt-[72px] bg-navy text-cream">
      <motion.div {...reveal} className={`${inset} grid gap-8 border-t border-powder/30 py-16 md:grid-cols-[1.05fr_.95fr] md:items-center md:gap-14 md:py-24`}>
        <div>
          <p className={`${code} text-powder`}>[ 04 ] / Volunteer</p>
          <h2 id="volunteer-title" className="mt-4 max-w-[15ch] font-editorial text-[clamp(2.6rem,6vw,6.5rem)] leading-[.97] tracking-tight">Become a Part of Project Catalyst</h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-cool">{content.volunteer.introduction}</p>
        </div>
        <div>
          <h3 className="text-lg font-medium">Ways to volunteer</h3>
          <ul className="mt-3 mb-6 divide-y divide-powder/35 border-y border-powder/35">
            {content.volunteer.opportunities.map((opportunity, index) => <li key={opportunity.title} className="flex items-start gap-4 py-3 text-base"><span className="font-mono text-sm text-powder" aria-hidden="true">0{index + 1}</span><span><span className="block font-medium">{opportunity.title}</span><span className="mt-0.5 block text-sm leading-relaxed text-cool">{opportunity.description}</span></span></li>)}
          </ul>
          <ActionLink url={content.volunteer.applicationUrl} label="Apply Now" unavailable="Application link not yet available." />
        </div>
      </motion.div>
    </section>
    <section id="donate" tabIndex={-1} aria-labelledby="donate-title" className="scroll-mt-[72px] bg-cream text-navy">
      <motion.div {...reveal} className={`${inset} grid gap-8 py-16 md:grid-cols-[1.05fr_.95fr] md:items-center md:gap-14 md:py-24`}>
        <div>
          <p className={code}>[ 05 ] / Support our work</p>
          <h2 id="donate-title" className="mt-4 max-w-[15ch] font-editorial text-[clamp(2.6rem,6vw,6.5rem)] leading-[.97] tracking-tight">Help Us Make a Difference</h2>
          <p className="mt-5 mb-6 max-w-lg text-lg leading-relaxed">{content.donations.introduction}</p>
          <ActionLink url={content.donations.url} label="Donate" unavailable={content.donations.qrImage && !qrFailed ? 'Scan the QR code to donate.' : 'Donation link not yet available.'} dark />
        </div>
        <div className="relative isolate grid min-h-56 place-items-center overflow-hidden rounded-xl border border-navy/25 p-5 md:min-h-72">
          <div className="absolute inset-0 -z-10"><Artwork variant={3} /></div>
          {content.donations.qrImage && !qrFailed ? (
            <figure className="rounded-lg bg-cool p-4 text-center">
              <img src={qrSrc} alt="Donation QR code" onError={() => setQrFailed(true)} className="mx-auto size-36 object-contain" />
              <figcaption className="mt-2 text-sm">Scan to donate</figcaption>
            </figure>
          ) : <p className="rounded-full border border-navy/25 bg-cool px-4 py-2 text-sm">{qrFailed ? 'Donation QR code unavailable' : 'Donation QR code placeholder'}</p>}
        </div>
      </motion.div>
    </section>
  </>
}

export default function App() {
  const hash = useHash()
  const isTeam = hash.startsWith(TEAM_HASH)

  useEffect(() => {
    document.title = isTeam ? 'About the Team — Project Catalyst' : 'Project Catalyst — Small ideas. Lasting change.'
    if (isTeam || !hash || hash === '#home') {
      window.scrollTo(0, 0)
      return
    }
    const id = hash.replace(/^#/, '')
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash, isTeam])

  return <div id="home" tabIndex={-1} className="bg-cream text-navy">
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:bg-cream focus:p-3">Skip to content</a>
    <Navigation isTeam={isTeam} />
    {isTeam ? <TeamPage /> : <>
      <main id="main" tabIndex={-1}>
        <Hero />
        <section id="about" tabIndex={-1} className="scroll-mt-[72px]">
          <div className={`${inset} grid gap-8 py-16 md:grid-cols-[.95fr_1.05fr] md:items-center md:py-26`}>
            <div>
              <h2 className="font-editorial text-[clamp(2.6rem,6vw,6rem)] leading-[.95] font-normal tracking-tight">ABOUT US <span className="whitespace-nowrap">— [01]</span></h2>
              <div className="mt-5 max-w-lg space-y-4 text-lg leading-relaxed md:mt-8">
                {content.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <a href={TEAM_HASH} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 text-sm text-cream hover:bg-[#365891]">Meet the team <Arrow direction="diagonal" className="size-4" /></a>
            </div>
            <AboutPhoto />
          </div>
        </section>
        <Need />
        <Work />
        <Participation />
      </main>
      <Footer />
    </>}
  </div>
}
