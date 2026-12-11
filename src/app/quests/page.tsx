import QuestsPage from './QuestsPage'

export { metadata } from './QuestsPage'

// Prerendered with no query. Requests carrying ?card= are rewritten in
// next.config.mjs to ./filtered, which renders per request as before.
export default function Page() {
  return <QuestsPage searchParams={Promise.resolve({})} />
}
