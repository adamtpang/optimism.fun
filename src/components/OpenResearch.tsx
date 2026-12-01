import { CHECKED_ON, openResearchFor, openResearchHref } from '@/data/open-research'

/**
 * Links down from a ranked problem to the unsolved research questions inside
 * it, as listed on openproblems.space. Renders nothing when no link is mapped.
 */
export default function OpenResearch({ problemSlug }: { problemSlug: string }) {
  const links = openResearchFor(problemSlug)
  if (links.length === 0) return null

  return (
    <section className="site-shell py-10 border-b border-hair" id="open-research">
      <h2 className="text-h2 text-ink-100">Open research questions</h2>
      <p className="text-small text-ink-400 mt-2 max-w-[60ch]">
        What papers since 2021 say is still unknown here, collected by{' '}
        <a href="https://openproblems.space/about" target="_blank" rel="noopener noreferrer" className="text-info underline">
          openproblems.space
        </a>
        , a free and open map. Links checked {CHECKED_ON}.
      </p>
      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.path} className="min-w-0">
            <a
              href={openResearchHref(link)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-100 hover:text-primary break-words first-letter:uppercase inline-block"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
