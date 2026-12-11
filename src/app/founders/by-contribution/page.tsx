import FoundersPage from '../FoundersPage'

export { metadata } from '../FoundersPage'

// Prerendered contribution sort, served for /founders?sort=contribution via a
// rewrite in next.config.mjs.
export default function Page() {
  return <FoundersPage searchParams={Promise.resolve({ sort: 'contribution' })} />
}
