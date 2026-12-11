import MediaPage from './MediaPage'

export { metadata } from './MediaPage'

// The feed shows relative dates ("3d ago"), so refresh the prerender hourly.
export const revalidate = 3600

// Prerendered with no query. Requests carrying ?problem= or ?source= are rewritten in
// next.config.mjs to ./filtered, which renders per request as before.
export default function Page() {
  return <MediaPage searchParams={Promise.resolve({})} />
}
