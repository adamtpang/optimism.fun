import CompaniesPage from './CompaniesPage'

export { metadata } from './CompaniesPage'

// Prerendered. /companies?sort=contribution is rewritten in next.config.mjs to
// ./by-contribution, the other prerendered sort.
export default function Page() {
  return <CompaniesPage searchParams={Promise.resolve({})} />
}
