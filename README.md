# AGRONOVA APP

Progressive web app starter for AGRONOVA PRESTIGE, built from the five product specification documents and the supplied visual identity sheets.

## Run locally

Install the locked dependencies and start the development server:

```sh
npm install
npm run dev
```

Create a production bundle with `npm run build`.

## Current scope

- Mobile first French interface, primary navigation, dashboard, lot list and lot detail.
- Lot creation follows the specification: breed, entry date and age, paid and bonus quantities, purchase price, and economic objective.
- Lot events (mortality, sales, feed purchases, expenses and health records) are stored in IndexedDB and remain available on the device offline.
- Headcount is derived from lot events. Events are quantity checked and cannot reduce the lot below zero.
- The PWA shell is cached by a service worker.
- The supplied Hubbard Efficiency Plus sheet is transcribed for ages J1–J42. Its daily feed and average-weight figures are labelled as user-provided and awaiting scientific-source confirmation; other breeds still return `SCIENTIFIC_REFERENCE_NOT_FOUND`.
- Home and lot dashboards show live headcount, real cash expenses, current cost per surviving bird, historical losses, and a recovery price when the feed reference and dated feed purchase prices are complete.
- Historical losses are shown as a breakdown of production costs, not added a second time. Sale and mortality cost snapshots are kept when the required cost inputs are available.
- Actual feed purchases remain separate from normative feed consumption. Feed purchase forms record kilograms and unit price per kilogram; the total cash amount is calculated automatically. Theoretical feed cost uses the dated weighted-average known purchase price, and is not double-counted as a second cash expense.
- Other dated expenses are attributed across the birds alive on that date. The same cost is not pushed back onto birds that had already died or left; each sale or loss keeps its cost snapshot when inputs are complete.
- When no birds remain, the lot view switches to a final result summary showing revenue minus production costs and the historical losses included in those costs.
- Sale, target-profit, investment-recovery and target-margin simulations use the selected lot's current figures, validate the planned sale quantity, display the hypothetical result, and persist the scenario separately from real events.
- The production recovery calculation depends on the user-provided feed reference and local lot events. It is a decision aid; it is not a guarantee of profit.

## Architecture note

The repository contained only top-level Gradle settings and no Android `app` module or application source. Document 3 specifies a React + TypeScript PWA, so this implementation follows that product architecture. The existing Gradle files are left in place. The current offline data store is a local-first frontend foundation; server sync, authentication, and backend authority remain to be added.
