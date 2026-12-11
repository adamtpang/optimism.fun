import CompaniesPage from '../CompaniesPage'

export { metadata } from '../CompaniesPage'

// Prerendered contribution sort, served for /companies?sort=contribution via a
// rewrite in next.config.mjs.
export default function Page() {
  return <CompaniesPage searchParams={Promise.resolve({ sort: 'contribution' })} />
}
