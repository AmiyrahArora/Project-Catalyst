import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { content, type TeamMember } from './content'
import { useImageUrl } from './drive'
import { Arrow, Footer, Mark, code, inset } from './ui'

const members = content.team
const memberById = new Map<string, TeamMember>(members.map((member) => [member.id, member]))
const hotspots = content.teamPhoto.hotspots
const photoWidth = content.teamPhoto.width
const photoHeight = content.teamPhoto.height
const initials = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
type Point = [number, number]
const polygonPoints = (polygon: Point[]) => polygon.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const polygonClipPath = (polygon: Point[]) => `polygon(${polygon.map(([x, y]) => `${((x / photoWidth) * 100).toFixed(2)}% ${((y / photoHeight) * 100).toFixed(2)}%`).join(', ')})`

/** Signed area; positive means clockwise on screen (y grows down). */
const polygonArea = (polygon: Point[]) => polygon.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = polygon[(index + 1) % polygon.length]
  return sum + x * nextY - nextX * y
}, 0) / 2

const intersectLines = (a1: Point, a2: Point, b1: Point, b2: Point): Point | null => {
  const d1x = a2[0] - a1[0]
  const d1y = a2[1] - a1[1]
  const d2x = b2[0] - b1[0]
  const d2y = b2[1] - b1[1]
  const denominator = d1x * d2y - d1y * d2x
  if (Math.abs(denominator) < 1e-6) return null
  const t = ((b1[0] - a1[0]) * d2y - (b1[1] - a1[1]) * d2x) / denominator
  return [a1[0] + t * d1x, a1[1] + t * d1y]
}

/** Move each edge outward by `distance` pixels, so the outline sits just outside the person. */
const offsetPolygon = (polygon: Point[], distance: number): Point[] => {
  const outward = polygonArea(polygon) > 0 ? 1 : -1
  const lines = polygon.map((point, index) => {
    const next = polygon[(index + 1) % polygon.length]
    const dx = next[0] - point[0]
    const dy = next[1] - point[1]
    const length = Math.hypot(dx, dy) || 1
    const nx = (dy / length) * outward * distance
    const ny = (-dx / length) * outward * distance
    return { start: [point[0] + nx, point[1] + ny] as Point, end: [next[0] + nx, next[1] + ny] as Point, shift: [nx, ny] as Point }
  })
  return polygon.map((point, index) => {
    const previous = lines[(index - 1 + lines.length) % lines.length]
    const current = lines[index]
    const corner = intersectLines(previous.start, previous.end, current.start, current.end)
    if (!corner || Math.hypot(corner[0] - point[0], corner[1] - point[1]) > distance * 3) {
      return [point[0] + current.shift[0], point[1] + current.shift[1]]
    }
    return corner
  })
}

/** Round the corners with Chaikin corner cutting. The curve stays inside the polygon. */
const smoothPolygon = (polygon: Point[], iterations = 3): Point[] => {
  let result = polygon
  for (let iteration = 0; iteration < iterations; iteration++) {
    const next: Point[] = []
    result.forEach((point, index) => {
      const after = result[(index + 1) % result.length]
      next.push([point[0] * 0.75 + after[0] * 0.25, point[1] * 0.75 + after[1] * 0.25])
      next.push([point[0] * 0.25 + after[0] * 0.75, point[1] * 0.25 + after[1] * 0.75])
    })
    result = next
  }
  return result.map(([x, y]) => [Math.min(Math.max(x, 0), photoWidth), Math.min(Math.max(y, 0), photoHeight)] as Point)
}

// Soft focus shape for each member: a smooth outline that sits just outside the body.
const focusPolygons = new Map(hotspots.map((hotspot) => [hotspot.memberId, smoothPolygon(offsetPolygon(hotspot.polygon, 7))]))

export default function TeamPage() {
  const reduced = useReducedMotion()
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const activeId = hoverId ?? pinnedId
  const active = activeId ? memberById.get(activeId) : undefined
  const activeHotspot = activeId ? hotspots.find((hotspot) => hotspot.memberId === activeId) : undefined
  const activeFocusPolygon = activeId ? focusPolygons.get(activeId) : undefined
  const founder = members.find((member) => member.founder) ?? members[0]
  const founderPhoto = founder.photo
  const founderSrc = useImageUrl(founderPhoto ?? '')
  const groupSrc = useImageUrl(content.teamPhoto.image)

  const preview = (memberId: string, pointerType?: string) => {
    if (pointerType === undefined || pointerType === 'mouse') setHoverId(memberId)
  }
  const clearPreview = (pointerType?: string) => {
    if (pointerType === undefined || pointerType === 'mouse') setHoverId(null)
  }
  const select = (memberId: string) => {
    setPinnedId(memberId)
    setHoverId(null)
  }

  return <div className="bg-cream text-navy">
    <main id="main" tabIndex={-1}>
      {/* Page header */}
      <section aria-labelledby="team-page-title" className="bg-cream text-navy">
        <div className={`${inset} pt-10 pb-12 md:pt-16 md:pb-16`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className={`${code} text-navy/70`}>[ 02 ] / About the Team</p>
            <a href="#home" className={`${code} inline-flex min-h-11 items-center gap-2 hover:underline`}>Back to home <Arrow direction="up" className="size-4" /></a>
          </div>
          <h1 id="team-page-title" className="mt-5 font-editorial text-[clamp(2.7rem,7.5vw,7rem)] leading-[.92] font-normal tracking-tight uppercase">About the<br className="sm:hidden" /> Team.</h1>
          <p className="mt-6 max-w-xl border-l-2 border-navy/25 pl-4 text-lg leading-relaxed text-navy/75">{content.teamPage.introduction}</p>
        </div>
      </section>

      {/* Founder introduction */}
      <section aria-labelledby="founder-title" className="border-t border-navy/15 bg-cream text-navy">
        <div className={`${inset} grid gap-8 py-16 md:grid-cols-[1.05fr_.95fr] md:items-center md:gap-14 md:py-24`}>
          <motion.figure initial={reduced ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .5 }} className="relative overflow-hidden rounded-xl border border-navy/25 bg-cool">
            {founderPhoto ? <img src={founderSrc} alt={`${founder.name}, ${founder.role}`} draggable={false} className="aspect-[1.5] w-full object-cover object-[center_35%]" /> : <div className="aspect-[1.5]"><Mark className="size-full p-16 text-navy/20" /></div>}
            <figcaption className="absolute right-3 bottom-3 rounded-full bg-navy px-3 py-1 font-mono text-xs text-cream">FIG. FOUNDER</figcaption>
          </motion.figure>
          <div>
            <p className={`${code} text-navy/70`}>[ Founder ]</p>
            <h2 id="founder-title" className="mt-3 max-w-[15ch] font-editorial text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[.95] font-normal tracking-tight">Meet our founder.</h2>
            <p className="mt-5 font-display text-2xl font-semibold tracking-tight">{founder.name}</p>
            <p className="mt-1 text-sm text-navy/70">{founder.role}</p>
            <p className="mt-5 max-w-lg text-lg leading-relaxed">{content.teamPage.founderIntroduction}</p>
            <a href="#team-photo" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 text-sm text-cream hover:bg-[#365891]">Meet the whole team <Arrow direction="diagonal" className="size-4" /></a>
          </div>
        </div>
      </section>

      {/* Interactive group photograph */}
      <section id="team-photo" tabIndex={-1} aria-labelledby="team-photo-title" className="scroll-mt-[72px] bg-navy text-cream">
        <div className={`${inset} border-t border-powder/30 py-16 md:py-24`}>
          <p className={`${code} text-powder`}>[ 03 ] / The team</p>
          <h2 id="team-photo-title" className="mt-8 mb-8 font-editorial text-[clamp(2.5rem,5.6vw,5.6rem)] leading-[.95] font-normal tracking-tight">The people behind Project Catalyst.</h2>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
            <figure>
              <div className="relative overflow-hidden rounded-xl border border-powder/45 bg-[#0c1e42]">
                <img src={groupSrc} alt={content.teamPhoto.alt} draggable={false} className="block aspect-[1600/1066] w-full select-none object-cover" />
                {activeHotspot && activeFocusPolygon && <svg aria-hidden="true" viewBox={`0 0 ${photoWidth} ${photoHeight}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
                  <defs>
                    <filter id="team-focus-blur" x="-5%" y="-5%" width="110%" height="110%">
                      <feGaussianBlur stdDeviation="7" edgeMode="duplicate" />
                    </filter>
                    <filter id="team-focus-soften" x="-10%" y="-10%" width="120%" height="120%">
                      <feGaussianBlur stdDeviation="6" />
                    </filter>
                    <mask id="team-focus-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={photoWidth} height={photoHeight}>
                      <rect width={photoWidth} height={photoHeight} fill="white" />
                      <polygon points={polygonPoints(activeFocusPolygon)} fill="black" filter="url(#team-focus-soften)" />
                    </mask>
                  </defs>
                  {/* Blurred copy of the photo with the active member left sharp */}
                  <image href={groupSrc} width={photoWidth} height={photoHeight} preserveAspectRatio="none" filter="url(#team-focus-blur)" mask="url(#team-focus-mask)" />
                </svg>}
                {hotspots.map((hotspot) => {
                  const member = memberById.get(hotspot.memberId)
                  if (!member) return null
                  const isPinned = pinnedId === member.id
                  return <button
                    key={hotspot.memberId}
                    type="button"
                    aria-label={`${member.name}, ${member.role}`}
                    aria-pressed={isPinned}
                    onClick={() => select(member.id)}
                    onPointerEnter={(event) => preview(member.id, event.pointerType)}
                    onPointerLeave={(event) => clearPreview(event.pointerType)}
                    onFocus={() => preview(member.id)}
                    onBlur={(event) => { if (!event.currentTarget.matches(':hover')) clearPreview() }}
                    style={{ clipPath: polygonClipPath(hotspot.polygon) }}
                    className="absolute inset-0 cursor-pointer bg-transparent focus:outline-none"
                  />
                })}
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-powder">
                <span>FIG. TEAM / {hotspots.length} members</span>
                <span>Hover or tap a person</span>
              </figcaption>
            </figure>

            {/* Details card */}
            <div aria-live="polite" className="min-h-[19rem]">
              <motion.div key={active ? active.id : 'hint'} initial={reduced ? false : { opacity: .4, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }} className="rounded-xl border border-powder/35 bg-cream p-6 text-navy md:p-7">
                {active ? <>
                  <div className="flex items-center justify-between gap-3">
                    <p className={`${code} text-navy/70`}>[ Member {String(members.findIndex((member) => member.id === active.id) + 1).padStart(2, '0')} / {String(members.length).padStart(2, '0')} ]</p>
                    {pinnedId === active.id && <span className="rounded-full border border-navy/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[.08em] text-navy/70">Selected</span>}
                  </div>
                  <h3 className="mt-3 font-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-tight">{active.name}</h3>
                  <p className="mt-1 text-sm text-navy/70">{active.role}</p>
                  <p className="mt-5 font-mono text-[11px] uppercase tracking-[.1em] text-navy/60">Introduction</p>
                  <p className="mt-1 text-base leading-relaxed">{active.introduction}</p>
                  {!hotspots.some((hotspot) => hotspot.memberId === active.id) && <p className="mt-4 font-mono text-xs text-navy/60">Not visible in the group photo.</p>}
                </> : <>
                  <p className={`${code} text-navy/70`}>[ Team member ]</p>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">Meet the team.</h3>
                  <p className="mt-3 text-base leading-relaxed text-navy/80">Hover, focus or tap a person in the group photograph to preview a member. Click or tap a person to keep their details visible here.</p>
                  <p className="mt-4 font-mono text-xs text-navy/60">Some member introductions are placeholders for now.</p>
                </>}
              </motion.div>
            </div>
          </div>

          {/* All eight members */}
          <div className="mt-12 border-t border-powder/35 pt-6 md:mt-14">
            <h3 className={`${code} text-powder`}>[ All eight members ]</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {members.map((member, index) => {
                const isPinned = pinnedId === member.id
                const isActive = activeId === member.id
                const onPhoto = hotspots.some((hotspot) => hotspot.memberId === member.id)
                return <button
                  key={member.id}
                  type="button"
                  aria-pressed={isPinned}
                  onClick={() => select(member.id)}
                  onPointerEnter={(event) => preview(member.id, event.pointerType)}
                  onPointerLeave={(event) => clearPreview(event.pointerType)}
                  onFocus={() => preview(member.id)}
                  onBlur={() => clearPreview()}
                  className={`group flex min-h-[68px] cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${isActive || isPinned ? 'border-cream bg-cream text-navy' : 'border-powder/30 text-cream hover:border-powder/70 hover:bg-[#1b3a72]'}`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full border font-mono text-[11px] ${isActive || isPinned ? 'border-navy/30 bg-navy text-cream' : 'border-powder/50 text-powder'}`}>{initials(member.name)}</span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-sm font-medium">{member.name}{member.founder && <span className="rounded-full border border-current px-2 py-0.5 font-mono text-[9px] uppercase tracking-[.08em] opacity-70">Founder</span>}</span>
                    <span className={`block truncate text-xs ${isActive || isPinned ? 'text-navy/70' : 'text-cool/80'}`}>{member.role}<span className="sr-only">.</span></span>
                    <span className="sr-only">{onPhoto ? '' : ' Not visible in the group photo.'}</span>
                  </span>
                  <span className="ml-auto hidden font-mono text-[10px] opacity-60 sm:block">{String(index + 1).padStart(2, '0')}</span>
                </button>
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
    <div className="bg-navy text-cream"><div className={`${inset} border-t border-powder/30`} /></div>
    <Footer />
  </div>
}
