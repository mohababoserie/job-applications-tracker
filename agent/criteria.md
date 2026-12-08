# Search criteria

What the daily job search looks for and how it scores each post. The daily cloud task reads this file.
Edit it to change what gets shortlisted.

## Target roles

Sales Manager, Project Sales Manager, B2B Sales Manager, Key Account Manager, Business Development Manager,
Area / Regional Sales Manager. Senior Sales Supervisor only if the company is a strong fit.

## Industry (must be B2B)

Building materials and construction products: tiles and ceramics, sanitaryware, bathroom and kitchen fittings,
paints and coatings, steel and rebar, cement and ready-mix, aluminium and glass, doors and joinery, insulation and
waterproofing, MEP supplies, flooring, facades, building chemicals. Selling to contractors, developers,
consultants, fit-out companies and distributors.

## Locations

1. **Egypt**: Cairo, New Cairo, 6th of October, Alexandria, any governorate.
2. **Abroad, only jobs that hire from Egypt**: the post says it recruits in Egypt, is posted with an Egypt location
   for a job abroad, or offers visa sponsorship / relocation / "open to all nationalities".
   Countries: Saudi Arabia, Qatar, Kuwait, Oman, Bahrain, Iraq, Libya, Africa.

- Skip roles reserved for locals ("Saudi nationals only", Qatari/Kuwaiti/Omani nationals, Saudization roles)
  and jobs abroad that only accept candidates already in the country.
- Don't search the UAE. UAE jobs already in the tracker stay there.

## Scoring (100 points)

| Factor | Points | Full marks when |
|---|---|---|
| Role title / level | 25 | Sales / Project Sales / KAM / BD **Manager** |
| Industry fit | 25 | Building materials or construction products, B2B / project sales |
| Experience match | 15 | Asks 7-15 years, GCC experience, team leadership |
| Location | 15 | Egypt = 15; abroad and clearly hiring from Egypt / sponsoring = 13; abroad, unclear = 6 |
| Requirements met | 15 | Every must-have fits the candidate |
| Freshness | 5 | Posted within 14 days |

- **Below 55:** skipped. **55 and above:** shortlisted.
- Hard skip: retail / showroom-only B2C sales, insurance, real estate brokerage, call centre, pure telesales,
  roles needing a language other than Arabic or English, or an engineering degree as a must-have.

## Where to search

- Bayt: `https://www.bayt.com/en/<country>/jobs/<keywords>-jobs/`
  (for example `https://www.bayt.com/en/egypt/jobs/sales-manager-building-materials-jobs/`,
  `https://www.bayt.com/en/saudi-arabia/jobs/project-sales-manager-jobs/`). Job id: `bayt-<number at the end of the URL>`.
- LinkedIn public job search (past week):
  `https://www.linkedin.com/jobs/search/?keywords=<words>&location=<place>&f_TPR=r604800`. Job id: the number in `/jobs/view/<id>`.
  LinkedIn often refuses automated reads; if it does, skip it.
- Searches: `Sales Manager building materials` (Egypt), `Project Sales Manager` (Egypt),
  `Key Account Manager building materials` / `ceramics` / `sanitary ware` / `paints` / `steel` (Egypt),
  `Sales Manager building materials` (Saudi Arabia, Qatar, Kuwait, Oman), and job-board or company career pages that
  a web search for these phrases turns up.
- Wuzzuf and other sites with a bot check or sign-in wall: skip them.
