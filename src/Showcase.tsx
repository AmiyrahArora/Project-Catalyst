import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { content, type ShowcaseSlide, type TeamMember } from './content'
import { useDriveImages, useImageUrl } from './drive'

export function Artwork({ variant }: { variant: number }) {
  const mode = variant % 6
  const backgrounds = ['#a8c6ed', '#edf0f5', '#4f71b9', '#f5f0e6', '#365891', '#a8c6ed']
  const ink = mode === 2 || mode === 4 ? '#edf0f5' : '#122b5a'
  return <svg viewBox="0 0 240 168" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
    <path fill={backgrounds[mode]} d="M0 0h240v168H0z" />
    <g fill="none" stroke={ink}>
      {mode === 0 && Array.from({ length: 15 }, (_, i) => <path key={i} opacity={.35 + i * .033} d={`M-15 ${-48 + i * 16} Q44 ${-90 + i * 15} 112 ${12 + i * 9}T255 ${35 + i * 11}`} />)}
      {mode === 1 && <>
        <path d="M26 24h188v120H26zM26 39h188M26 126h188M42 39v87m157-87v87" />
        {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={120} cy={83} rx={13 + 10 * i} ry={40} transform={`rotate(${i * 26} 120 83)`} />)}
        <circle cx="120" cy="83" r="7" fill={ink} />
      </>}
      {mode === 2 && <>
        {Array.from({ length: 10 }, (_, i) => <path key={i} opacity={.3 + i * .06} d={`M${-42 + i * 12} 167 120 ${-27 + i * 9} ${282 - i * 12} 167Z`} />)}
        <path d="M25 137h190M120 14v140" strokeDasharray="3 5" />
        <circle cx="120" cy="72" r="31" />
      </>}
      {mode === 3 && <>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx="122" cy="83" r={12 + i * 7} opacity={.73 - i * .03} strokeDasharray={`${2 + i * 3} ${1 + i}`} />)}
        <path d="M17 83h208M122 6v155" />
        <circle cx="122" cy="83" r="6" fill={ink} />
      </>}
      {mode === 4 && <>
        <path d="M0 0h240v168H0zm60 0v168m60-168v168m60-168v168M0 56h240M0 112h240" opacity=".4" />
        {Array.from({ length: 6 }, (_, i) => <path key={i} strokeWidth={1.3} d={`M${8 + i * 38} ${30 + i % 2 * 19}q48 10 12 57t3 60q-39-33-16-69t1-48Z`} />)}
      </>}
      {mode === 5 && <>
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M-10 ${28 + i * 7}c55 ${-65 + i * 3} 81 ${40 - i * 2} 119 ${23 - i * 3}s81 ${-47 + i * 4} 142 ${-12 + i * 2}`} opacity={.3 + i * .03} />)}
        <circle cx="171" cy="62" r="38" fill={ink} opacity=".8" />
      </>}
    </g>
    <path stroke={ink} opacity=".7" d="M10 15h12m-6-6v12m202-6h12m-6-6v12M10 153h12m-6-6v12m202-6h12m-6-6v12" />
  </svg>
}

// Captions come from the slide itself. Portrait slides use the member's own
// photograph and name. Showcase slides have no member, so they show no caption.
const memberById = new Map<string, TeamMember>(content.team.map((member) => [member.id, member]))
const indexOf = (value: number, count: number) => ((Math.round(value) % count) + count) % count

function Slide({ frame, index, count, rotation, choose, active }: { frame: ShowcaseSlide; index: number; count: number; rotation: MotionValue<number>; choose: () => void; active: boolean }) {
  const member = frame.kind === 'portrait' ? memberById.get(frame.memberId) : undefined
  const image = frame.kind === 'portrait' ? member?.photo ?? '' : frame.image ?? ''
  const src = useImageUrl(image)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])
  const label = frame.kind === 'portrait' && member ? `Select ${member.name}, ${member.role}` : `Select showcase frame ${index + 1}`
  const step = 2 * Math.PI / count
  const angle = useTransform(rotation, (value) => (index - value) * step)
  const x = useTransform(angle, (a) => `${50 + 52 * Math.sin(a)}%`)
  const y = useTransform(angle, (a) => `${47 + 22 * Math.cos(a) - 1.5 * Math.sin(a)}%`)
  const z = useTransform(angle, (a) => -200 + 200 * Math.cos(a))
  const order = useTransform(angle, (a) => Math.round(100 + 90 * Math.cos(a)))
  const opacity = useTransform(angle, (a) => .65 + .35 * Math.cos(a))
  const rotateY = useTransform(angle, (a) => 59 * Math.sin(a))
  const scale = useTransform(angle, (a) => .86 + .14 * Math.cos(a))
  return <motion.button style={{ left: x, top: y, z, zIndex: order, opacity, rotateY, scale }} type="button"
    aria-label={label} aria-pressed={active} onClick={choose}
    className="absolute aspect-[1.43] w-[33%] max-w-[238px] -translate-x-1/2 -translate-y-1/2 cursor-pointer overflow-hidden rounded-[6px] bg-powder text-cream shadow-[0_14px_42px_#070f2e75] ring-1 ring-white/15 focus-visible:opacity-100! sm:w-[21%] lg:w-[18%]">
    {src && !failed ? <img draggable={false} alt="" src={src} onError={() => setFailed(true)} className="pointer-events-none size-full object-cover object-[center_25%]" /> : <Artwork variant={frame.art} />}
  </motion.button>
}

export default function Showcase() {
  const rotation = useMotionValue(0)
  const reduced = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [selected, setSelected] = useState(0)
  const drive = useDriveImages()
  const slides = useMemo<ShowcaseSlide[]>(() => {
    // The Drive folder sends 8 random photos from the latest session. They fill
    // the empty showcase frames, one photo per frame. Extra photos are kept only
    // if the list ever has more photos than frames.
    const base = content.showcase.slides
    const photos = drive.showcase
    let next = 0
    const filled = base.map((slide) => {
      if (slide.kind === 'showcase' && !slide.image && next < photos.length) {
        return { ...slide, image: photos[next++] }
      }
      return slide
    })
    const extra: ShowcaseSlide[] = photos.slice(next).map((image, index) => ({
      id: `drive-showcase-${next + index}`,
      kind: 'showcase',
      art: (base.length + index) % 6,
      image,
    }))
    return [...filled, ...extra]
  }, [drive.showcase])
  const count = slides.length
  const countRef = useRef(count)
  countRef.current = count
  const [interacting, setInteracting] = useState(false)
  const animation = useRef<{ stop: () => void } | null>(null)
  const drag = useRef<{ id: number; x: number; value: number; moved: boolean } | null>(null)
  const blockClick = useRef(false)
  const wheel = useRef(0)

  useEffect(() => {
    if (reduced || paused || hovered || focused || interacting || !visible) return
    let frame = 0
    let last = 0
    function tick(now: number) {
      if (last && !document.hidden) rotation.set(rotation.get() + Math.min(now - last, 40) * .00014)
      last = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [rotation, reduced, paused, hovered, focused, interacting, visible])

  useEffect(() => rotation.on('change', (value) => setSelected(indexOf(value, countRef.current))), [rotation])
  useEffect(() => () => animation.current?.stop(), [])

  const go = (value: number) => {
    setPaused(true)
    animation.current?.stop()
    if (reduced) rotation.set(value)
    else animation.current = animate(rotation, value, { type: 'spring', stiffness: 125, damping: 21 })
  }
  const choose = (index: number) => {
    const here = Math.round(rotation.get())
    const difference = (index - indexOf(here, count) + count) % count
    go(here + (difference > count / 2 ? difference - count : difference))
  }
  useEffect(() => {
    const element = stage.current
    if (!element) return
    function handle(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || (!event.shiftKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX))) return
      event.preventDefault()
      const time = performance.now()
      if (time - wheel.current < 290) return
      wheel.current = time
      setPaused(true)
      const next = Math.round(rotation.get()) + Math.sign(event.deltaX || event.deltaY)
      animation.current?.stop()
      if (reduced) rotation.set(next)
      else animation.current = animate(rotation, next, { type: 'spring', stiffness: 125, damping: 21 })
    }
    element.addEventListener('wheel', handle, { passive: false })
    return () => element.removeEventListener('wheel', handle)
  }, [rotation, reduced])

  const currentIndex = selected % count
  const current = slides[currentIndex]
  const person = current.kind === 'portrait' ? memberById.get(current.memberId) : undefined
  const controls = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-cream/45 text-sm transition-colors hover:bg-cream hover:text-navy'
  return <section id="showcase" tabIndex={-1} aria-roledescription="carousel" aria-label="Project Catalyst showcase" className="scroll-mt-18"
    onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        go(Math.round(rotation.get()) + (event.key === 'ArrowRight' ? 1 : -1))
      }
    }}>
    <div ref={stage} className="relative isolate h-[clamp(147px,31svh,270px)] touch-pan-y cursor-grab overflow-hidden perspective-[1000px] active:cursor-grabbing md:h-[clamp(250px,43svh,500px)] [mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]" 
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={() => { setHovered(false); if (!drag.current?.moved) { drag.current = null; setInteracting(false) } }}
      onFocus={() => setFocused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        blockClick.current = false
        drag.current = { id: e.pointerId, x: e.clientX, value: rotation.get(), moved: false }
        setInteracting(true)
      }}
      onPointerMove={(e) => {
        const current = drag.current
        if (!current || current.id !== e.pointerId) return
        const delta = current.x - e.clientX
        if (!current.moved && Math.abs(delta) > 8) {
          e.currentTarget.setPointerCapture(e.pointerId)
          current.moved = true
          blockClick.current = true
          animation.current?.stop()
        }
        if (current.moved && !reduced) rotation.set(current.value + delta / Math.max(60, e.currentTarget.clientWidth * .12))
      }}
      onPointerUp={(e) => {
        if (drag.current?.moved) {
          const delta = drag.current.x - e.clientX
          const next = Math.round(drag.current.value + delta / Math.max(60, e.currentTarget.clientWidth * .12))
          go(next === Math.round(drag.current.value) && Math.abs(delta) > 22 ? next + Math.sign(delta) : next)
        }
        drag.current = null
        setInteracting(false)
      }}
      onPointerCancel={() => { if (drag.current?.moved) go(Math.round(rotation.get())); drag.current = null; setInteracting(false) }}
      onClickCapture={(e) => { if (blockClick.current && e.detail > 0) { e.stopPropagation(); blockClick.current = false } }}>
      {slides.map((slide, index) => <Slide key={`${slide.id}-${count}`} frame={slide} index={index} count={count} rotation={rotation} choose={() => choose(index)} active={currentIndex === index} />)}
    </div>
    <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-5 sm:px-10 lg:px-[5.55%]">
      <div className="min-w-0 py-1">
        {person && <>
          <p className="text-sm font-semibold">{person.name}<span className="ml-2 inline-block font-normal text-powder">[ {person.role} ]</span></p>
          {!person.photo && <p className="text-sm text-cool">Photo coming soon</p>}
        </>}
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-1 font-mono text-sm tabular-nums text-powder">{String(currentIndex + 1).padStart(2, '0')} / {count}</span>
        {!reduced && <button type="button" className={controls} onClick={() => setPaused(!paused)} aria-label={paused ? 'Play showcase' : 'Pause showcase'}>{paused ? '▷' : 'Ⅱ'}</button>}
        <button type="button" className={controls} onClick={() => go(Math.round(rotation.get()) - 1)} aria-label="Previous showcase frame">←</button>
        <button type="button" className={controls} onClick={() => go(Math.round(rotation.get()) + 1)} aria-label="Next showcase frame">→</button>
      </div>
    </div>
  </section>
}
