'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import ClassActionBar from '@/components/ClassActionBar'
import { commitHref } from '@/lib/visitor-classes'
import type { MapProblem } from '@/lib/problem-map'

/**
 * Every problem on one round map. Slices are the biggest blocker, distance
 * from the middle is how hard it is, dot size is the people figure. The
 * picture is drawn twice, wide with names and narrow without, so it needs no
 * script to size itself. The menu does everything a click on the map does.
 */
type Slice = { id: string; label: string; rows: (MapProblem & { angle: number })[]; start: number; end: number }

const GAP = 3.2
const n2 = (v: number) => Math.round(v * 100) / 100
const at = (r: number, deg: number) => {
  const t = (deg * Math.PI) / 180
  return [n2(r * Math.cos(t)), n2(r * Math.sin(t))] as const
}

function wedge(r0: number, r1: number, start: number, end: number) {
  const large = end - start > 180 ? 1 : 0
  const [ax, ay] = at(r1, start)
  const [bx, by] = at(r1, end)
  const [cx, cy] = at(r0, end)
  const [dx, dy] = at(r0, start)
  return `M${ax} ${ay}A${r1} ${r1} 0 ${large} 1 ${bx} ${by}L${cx} ${cy}A${r0} ${r0} 0 ${large} 0 ${dx} ${dy}Z`
}

/** Science first, at the top. Within a slice, easier and harder alternate so dots do not touch. */
function buildSlices(rows: MapProblem[], labels: Record<string, string>): Slice[] {
  const kinds = Object.keys(labels).filter((k) => rows.some((r) => r.blocker === k))
  const step = (360 - GAP * kinds.length) / rows.length
  const first = rows.filter((r) => r.blocker === kinds[0]).length
  let angle = -90 - (step * first) / 2
  return kinds.map((id) => {
    const sorted = rows.filter((r) => r.blocker === id).sort((a, b) => b.people - a.people || a.slug.localeCompare(b.slug))
    const half = Math.ceil(sorted.length / 2)
    const mixed = sorted.slice(0, half).flatMap((r, i) => [r, sorted[half + i]].filter((x): x is MapProblem => !!x))
    const start = angle
    const placed = mixed.map((r, i) => ({ ...r, angle: start + step * (i + 0.5) }))
    angle = start + step * mixed.length
    const slice = { id, label: labels[id]!, rows: placed, start, end: angle }
    angle += GAP
    return slice
  })
}

function Wheel({
  slices,
  selected,
  onPick,
  names,
  idPrefix,
  summary,
}: {
  slices: Slice[]
  selected: string
  onPick: (slug: string) => void
  names: boolean
  idPrefix: string
  summary: string
}) {
  const R = names ? 236 : 146
  const BAND = names ? 26 : 24
  const halfW = names ? 400 : 178
  const halfH = R + BAND + (names ? 30 : 6)
  const all = slices.flatMap((s) => s.rows)
  const maxPeople = Math.max(...all.map((r) => r.people))
  const distance = (score: number) => n2(R * (0.13 + (0.87 * (10 - score)) / 7.4))
  const size = (people: number) => n2(Math.max(3.5, Math.sqrt(people / maxPeople) * R * 0.052))

  return (
    <svg viewBox={`${-halfW} ${-halfH} ${halfW * 2} ${halfH * 2}`} role="img" aria-label={summary} className="block w-full h-auto">
      {slices.map((s) => {
        const science = s.id === 'science'
        const mid = (((s.start + s.end) / 2) % 360 + 360) % 360
        const lower = mid < 180
        const r = R + BAND / 2 + (lower ? 4.5 : -4.5)
        const [ax, ay] = at(r, lower ? s.end : s.start)
        const [bx, by] = at(r, lower ? s.start : s.end)
        const id = `${idPrefix}-${s.id}`
        return (
          <g key={s.id}>
            <path d={wedge(R * 0.13, R, s.start, s.end)} className={science ? 'fill-teal-50' : 'fill-neutral-100'} />
            <path d={wedge(R + 2, R + BAND, s.start, s.end)} className={science ? 'fill-primary' : 'fill-neutral-200'} />
            <path id={id} d={`M${ax} ${ay}A${r} ${r} 0 0 ${lower ? 0 : 1} ${bx} ${by}`} fill="none" />
            <text textAnchor="middle" fontSize={13} fontWeight={600} className={science ? 'fill-primary-foreground' : 'fill-ink-100'}>
              <textPath href={`#${id}`} startOffset="50%">
                {s.label}
              </textPath>
            </text>
          </g>
        )
      })}
      {[9, 7, 5, 3].map((score) => (
        <circle key={score} r={distance(score)} fill="none" strokeDasharray="2 4" className="stroke-neutral-300" />
      ))}
      {slices.flatMap((s) =>
        s.rows.map((p) => {
          const on = p.slug === selected
          const strong = on || s.id === 'science'
          const [x, y] = at(distance(p.solvability), p.angle)
          const [ex, ey] = at(R, p.angle)
          // Names at the very top and bottom sit a little further out, clear of their neighbor.
          const steep = Math.abs(Math.cos((p.angle * Math.PI) / 180)) < 0.14
          const [nx, ny] = at(R + BAND + (steep ? 18 : 9), p.angle)
          const dot = size(p.people)
          return (
            <g key={p.slug} className="cursor-pointer" onClick={() => onPick(p.slug)} data-problem={p.slug}>
              <line x1={on ? 0 : x} y1={on ? 0 : y} x2={ex} y2={ey} strokeWidth={on ? 2 : 1} className={on ? 'stroke-primary' : 'stroke-neutral-300'} />
              <circle
                cx={x}
                cy={y}
                r={dot}
                strokeWidth={2}
                className={`${strong ? 'stroke-primary' : 'stroke-ink-500'} ${p.lowConfidence ? 'fill-background' : strong ? 'fill-primary' : 'fill-ink-500'}`}
              />
              <circle cx={x} cy={y} r={Math.max(dot + 4, 13)} fill="transparent" />
              {names && (
                <text
                  x={nx}
                  y={n2(ny + 4.5)}
                  fontSize={14}
                  fontWeight={on ? 600 : 400}
                  textAnchor={nx >= 0 ? 'start' : 'end'}
                  className={on ? 'fill-primary' : 'fill-ink-100'}
                >
                  {p.short}
                </text>
              )}
            </g>
          )
        }),
      )}
      <circle r={n2(R * 0.12)} className="fill-ink-100" />
      {names && (
        <text y={4.5} fontSize={13} fontWeight={600} textAnchor="middle" className="fill-background">
          Solved
        </text>
      )}
    </svg>
  )
}

export default function ProblemMap({
  rows,
  labels,
  updated,
}: {
  rows: MapProblem[]
  /** Blocker labels, in the order the slices run. */
  labels: Record<string, string>
  updated?: string
}) {
  const [selected, setSelected] = useState(rows[0]!.slug)
  const slices = useMemo(() => buildSlices(rows, labels), [rows, labels])
  const current = rows.find((r) => r.slug === selected) ?? rows[0]!
  const science = rows.filter((r) => r.blocker === 'science').length
  const summary = `${rows.length} problems by biggest blocker: ${slices.map((s) => `${s.label} ${s.rows.length}`).join(', ')}.`

  return (
    <figure className="border border-neutral-300 rounded bg-background p-5 md:p-8" id="problem-map">
      <p className="font-figure text-small text-ink-500">
        Problem map{updated ? ` · reviewed through ${updated}` : ''}
      </p>
      <h2 className="text-h2 md:text-h1 text-ink-100 mt-2 max-w-[26ch]">Most of these problems are not waiting on science</h2>
      <p className="text-body text-neutral-600 mt-3 max-w-[64ch]">
        Science is the biggest blocker for {science} of {rows.length}. The other {rows.length - science} are stuck on delivery, money,
        rules or coordination.
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] mt-6 items-center">
        <div>
          <div className="hidden md:block">
            <Wheel slices={slices} selected={current.slug} onPick={setSelected} names idPrefix="map-wide" summary={summary} />
          </div>
          <div className="md:hidden">
            <Wheel slices={slices} selected={current.slug} onPick={setSelected} names={false} idPrefix="map-narrow" summary={summary} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-small text-neutral-600">
            <li>Closer to the middle: easier to solve</li>
            <li>Bigger dot: more people</li>
            <li>Hollow dot: low confidence in the score</li>
          </ul>
        </div>

        <div className="border-t border-neutral-200 pt-5 lg:border-t-0 lg:pt-0">
          <label htmlFor="problem-map-pick" className="block text-small text-ink-500">
            Pick a problem
          </label>
          <select
            id="problem-map-pick"
            value={current.slug}
            onChange={(e) => setSelected(e.target.value)}
            className="mt-1 w-full min-h-11 rounded border border-neutral-300 bg-background px-3 text-body text-ink-100"
          >
            {slices.map((s) => (
              <optgroup key={s.id} label={`${s.label} (${s.rows.length})`}>
                {s.rows.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <div aria-live="polite" className="mt-5 lg:min-h-[19rem]">
            <h3 className="text-h3 text-ink-100">{current.name}</h3>
            <p className="text-small text-ink-500 mt-1">Biggest blocker: {labels[current.blocker]?.toLowerCase()}</p>
            <p className="text-body text-ink-100 mt-3">{current.claim}</p>
            <dl className="mt-4 space-y-2 text-small text-ink-400">
              <div>
                <dt className="inline font-figure text-body text-ink-100">{current.peopleLabel}</dt> <dd className="inline">{current.peopleUnit}</dd>
              </div>
              <div>
                <dt className="inline font-figure text-body text-ink-100">{current.solvability}/10</dt>{' '}
                <dd className="inline">solvability{current.lowConfidence ? ', low confidence' : ''}</dd>
              </div>
            </dl>
            <Link href={`/p/${current.slug}#why-unsolved`} className="mt-2 inline-flex items-center min-h-11 text-primary underline underline-offset-2">
              Why, and the sources
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-neutral-200">
        <ClassActionBar
          prompt={`What will you do about it? ${current.name}`}
          hrefs={{
            patron: commitHref(current.slug, 'patron'),
            founder: commitHref(current.slug, 'founder'),
            researcher: commitHref(current.slug, 'researcher'),
          }}
        />
        <p className="text-small text-neutral-600 mt-4 max-w-[76ch]">
          The biggest blocker is our sourced judgment and can be wrong. Each problem page says what would disprove it. Solvability is an
          editorial score. People figures count different things, so compare them roughly.{' '}
          <Link href="/methodology" className="text-primary underline underline-offset-2">
            How
          </Link>
        </p>
      </div>
    </figure>
  )
}
