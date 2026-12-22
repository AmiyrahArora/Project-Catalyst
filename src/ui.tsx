import { content } from './content'

export const inset = 'mx-auto w-full max-w-[1720px] px-4 sm:px-8 lg:px-[4.1%]'
export const code = 'font-mono text-sm uppercase tracking-[.1em]'

export function Arrow({ direction = 'diagonal', className = 'size-5' }: { direction?: 'up' | 'diagonal'; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6"><path d={direction === 'up' ? 'M12 20V5m-6 6 6-6 6 6' : 'M6 18 18 6M8 6h10v10'} /></svg>
}

const statIcons: Record<string, string[]> = {
  eye: ['M2.5 12c2-4 5.3-6.5 9.5-6.5s7.5 2.5 9.5 6.5c-2 4-5.3 6.5-9.5 6.5S4.5 16 2.5 12Z', 'M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z'],
  trees: ['M8 2.5 3 11.5h2.8L2 17.5h12l-3.8-6H13L8 2.5Z', 'M8 17.5V21.5', 'M17 6.5l-3.6 6.2h2.2l-2.8 4.8h8.4l-2.8-4.8h2.2L17 6.5Z', 'M17 17.5V21'],
  school: ['M4.5 21V9.5L12 4.5l7.5 5V21', 'M2.5 21h19', 'M9.5 21v-5h5v5', 'M8.5 11.5h1.5m4 0h1.5M8.5 14.5h1.5m4 0h1.5'],
  book: ['M4 5.5c2.5-.9 5.5-.6 8 1 2.5-1.6 5.5-1.9 8-1v13c-2.5-.9-5.5-.6-8 1-2.5-1.6-5.5-1.9-8-1v-13Z', 'M12 6.5v13'],
  heart: ['M12 20.5S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.5 2.8C20.5 15 12 20.5 12 20.5Z'],
  people: ['M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z', 'M2.5 20.5c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6', 'M16 4.8a3.4 3.4 0 0 1 0 6.4', 'M17.5 14.8c2.3.8 4 2.9 4 5.7'],
}

/** Line icon for a homepage figure. Unknown names get a simple default icon. */
export function StatIcon({ name, className = 'size-10' }: { name?: string; className?: string }) {
  const paths = statIcons[(name ?? '').trim().toLowerCase()] ?? ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z', 'M12 8v4l2.5 2.5']
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths.map((d) => <path key={d} d={d} />)}</svg>
}

export function Mark({ className = 'size-7' }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="1.65">
    <circle cx="20" cy="20" r="17" /><ellipse cx="20" cy="20" rx="7.5" ry="17" transform="rotate(44 20 20)" /><ellipse cx="20" cy="20" rx="7.5" ry="17" transform="rotate(-44 20 20)" /><circle cx="20" cy="20" r="2.3" fill="currentColor" stroke="none" />
  </svg>
}

export function Footer() {
  return <footer id="contact" tabIndex={-1} className="scroll-mt-[72px] bg-navy text-cream">
    <div className={`${inset} py-12 md:py-16`}>
      <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-7 border-b border-powder/35 pb-9 md:pb-12">
        <a href="#home" className="inline-flex min-h-11 items-center gap-3 font-display text-xl font-semibold tracking-tight"><Mark className="size-8 text-powder" /> Project Catalyst</a>
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-12 lg:gap-24">
          <div><p className={`${code} mb-1 text-powder`}>Contact</p>{content.email ? <a className="inline-flex min-h-11 items-center underline" href={`mailto:${content.email}`}>{content.email}</a> : <p className="py-2 text-sm">Add contact email</p>}</div>
          <div><p className={`${code} mb-1 text-powder`}>Social</p>{content.socials.map(({ label, url }) => url ? <a key={label} href={url} className="flex min-h-11 items-center gap-2 underline">{label} <Arrow direction="diagonal" className="size-4" /></a> : <p key={label} className="py-1 text-sm">Add {label} link</p>)}</div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3"><span className={code}>[ 06 ] / Contact</span><a href="#home" className={`${code} inline-flex min-h-11 items-center gap-2 hover:underline`}>Back to top <Arrow direction="up" className="size-4" /></a></div>
    </div>
  </footer>
}
