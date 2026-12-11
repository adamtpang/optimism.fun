import DiscoveriesPage from './DiscoveriesPage'

export { metadata } from './DiscoveriesPage'

// Prerendered with no query. Requests carrying ?problem= or ?risk= are rewritten in
// next.config.mjs to ./filtered, which renders per request as before.
export default function Page() {
  return <DiscoveriesPage searchParams={Promise.resolve({})} />
}
