import FoundersPage from './FoundersPage'

export { metadata } from './FoundersPage'

// Prerendered. /founders?sort=contribution is rewritten in next.config.mjs to
// ./by-contribution, the other prerendered sort.
export default function Page() {
  return <FoundersPage searchParams={Promise.resolve({})} />
}
