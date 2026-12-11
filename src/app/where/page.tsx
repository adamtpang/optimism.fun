import WherePage from './WherePage'

export { metadata } from './WherePage'

// Prerendered with no query. Requests carrying ?card= or ?quest= are rewritten in
// next.config.mjs to ./filtered, which renders per request as before.
export default function Page() {
  return <WherePage searchParams={Promise.resolve({})} />
}
