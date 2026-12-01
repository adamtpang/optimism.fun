/**
 * Open research questions: links from each problem to the matching part of
 * openproblems.space, a free, open map of unsolved questions that papers
 * themselves state (built from OpenAlex, CC0).
 *
 * optimism.fun ranks which problems matter. openproblems lists what is still
 * unknown inside them. Each link points to a topic (`/n/t...`), a subfield
 * (`/n/s...`) or a microfield keyword (`/k/...`) on that site.
 *
 * Every link was checked against the live API on CHECKED_ON: it exists, the
 * label is that site's own name for it, and it held at least five stated
 * problems. Counts are not copied here because they change as papers arrive.
 * Links that failed the check were left out, not guessed:
 * biology-of-aging and digitalization-of-payments (no problems),
 * pandemic-influenza-preparedness, cryobiology, organ-cryopreservation and
 * ectogenesis (under five), and vitrification (filed under reproductive
 * biology, which would mislead on organ banking).
 */
export const OPEN_RESEARCH_SITE = 'https://openproblems.space'
export const CHECKED_ON = '2026-11-30'

export type OpenResearchLink = {
  /** openproblems.space's own name for the topic or microfield. */
  label: string
  /** Path on openproblems.space. */
  path: `/n/${'t' | 's'}${number}` | `/k/${string}`
}

const t = (id: number, label: string): OpenResearchLink => ({ label, path: `/n/t${id}` })
const s = (id: number, label: string): OpenResearchLink => ({ label, path: `/n/s${id}` })
const k = (slug: string, label: string): OpenResearchLink => ({ label, path: `/k/${slug}` })

export const openResearch: Record<string, OpenResearchLink[]> = {
  biosecurity: [
    k('pandemic-preparedness', 'pandemic preparedness'),
    k('emerging-infectious-diseases', 'emerging infectious diseases'),
  ],
  'energy-abundance': [
    t(10597, 'Nuclear reactor physics and engineering'),
    t(11225, 'Geothermal Energy Systems and Applications'),
  ],
  'housing-construction': [
    t(10632, 'Housing Market and Economics'),
    k('affordable-housing', 'affordable housing'),
    s(2215, 'Building and Construction'),
  ],
  pedagogy: [
    t(11902, 'Intelligent Tutoring Systems and Adaptive Learning'),
    t(10162, 'Online and Blended Learning'),
  ],
  'infectious-disease': [
    t(10091, 'Malaria Research and Control'),
    t(10038, 'Tuberculosis Research and Epidemiology'),
    t(10112, 'HIV Research and Treatment'),
  ],
  'scientific-productivity': [t(10102, 'scientometrics and bibliometrics research')],
  longevity: [
    k('cellular-senescence', 'cellular senescence'),
    k('lifespan-extension', 'lifespan extension'),
  ],
  'fertility-decline': [s(3317, 'Demography'), k('low-fertility', 'low fertility')],
  loneliness: [
    k('loneliness-interventions', 'loneliness interventions'),
    k('social-loneliness', 'social loneliness'),
    k('prevalence-of-loneliness', 'prevalence of loneliness'),
  ],
  'extreme-poverty': [
    t(10446, 'Income, Poverty, and Inequality'),
    t(11556, 'Poverty, Education, and Child Welfare'),
  ],
  'climate-change': [
    t(10967, 'Carbon Dioxide Capture Technologies'),
    t(10471, 'Climate Change Policy and Economics'),
  ],
  'neglected-tropical-diseases': [
    k('neglected-tropical-diseases', 'neglected tropical diseases'),
    k('schistosomiasis-control', 'schistosomiasis control'),
    t(10823, 'Research on Leishmaniasis Studies'),
  ],
  'newborn-survival': [
    t(12741, 'Maternal and Neonatal Healthcare'),
    t(10549, 'Neonatal Respiratory Health Research'),
  ],
  hypertension: [t(10144, 'Blood Pressure and Hypertension Studies')],
  'ai-datacenter-power': [
    t(14098, 'Energy Efficiency in Computing'),
    k('green-data-centers', 'green data centers'),
    t(12451, 'Smart Grid and Power Systems'),
  ],
  'financial-infrastructure': [
    t(10987, 'Microfinance and Financial Inclusion'),
    t(10270, 'Blockchain Technology Applications and Security'),
  ],
  cancer: [
    t(10556, 'Global Cancer Incidence and Screening'),
    t(10158, 'Cancer Immunotherapy and Biomarkers'),
  ],
  copd: [t(10143, 'Chronic Obstructive Pulmonary Disease (COPD) Research')],
  diabetes: [
    t(10401, 'Diabetes Treatment and Management'),
    t(10839, 'Pancreatic function and diabetes'),
  ],
  'heart-disease': [
    k('coronary-artery-disease', 'coronary artery disease'),
    t(12955, 'Atherosclerosis and Cardiovascular Diseases'),
    t(10198, 'Heart Failure Treatment and Management'),
  ],
  'organ-banking': [k('organ-preservation', 'organ preservation')],
  'organ-shortage': [
    t(11163, 'Organ Donation and Transplantation'),
    t(12654, 'Xenotransplantation and immune response'),
  ],
  'brain-computer-interface': [t(10429, 'EEG and Brain-Computer Interfaces')],
  'ai-clinical-care': [
    t(11396, 'Artificial Intelligence in Healthcare'),
    k('clinical-decision-support', 'clinical decision support'),
  ],
  'artificial-womb': [k('artificial-placenta', 'artificial placenta')],
}

export const openResearchFor = (slug: string): OpenResearchLink[] => openResearch[slug] ?? []

export const openResearchHref = (link: OpenResearchLink): string => OPEN_RESEARCH_SITE + link.path
