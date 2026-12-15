# ServiceSpace — Simulated Service Booking Website

## Project purpose
A responsive, accessible front-end demonstration for Internship Task 01. It displays the 24 fictional service records supplied in `data/practice-data.csv` and provides a local-only booking form.

## How to run
1. Keep the folder structure unchanged.
2. Open `index.html` in a current web browser (Chrome, Edge, Firefox or Safari).
3. Browse/filter/search the service cards, choose a service, and try the booking form.
4. For the best responsive check, use the browser's device toolbar or resize the window to a mobile width.

No installation, account, API key, backend, or network service is required. The Google Fonts import is an optional visual enhancement; system sans-serif fonts are used if it cannot load.

## Supplied inputs
- `data/practice-data.csv` — original 24-row practice input.
- `data/data-dictionary.csv` — field names and meanings/units.
- `data/validation-template-original.csv` — original blank validation template.
- `assets/services.js` — browser-ready data array generated from the supplied CSV so the page can run locally without a server or CSV parsing dependency.

## Data fields
- `service_id`: synthetic identifier; kept as text.
- `name`: fictional service name.
- `duration_min`: duration in minutes.
- `price`: fictional numeric practice value. The supplied dictionary does not specify a currency, so the interface labels it as “units” and does not add a currency symbol.
- `available_slot`: fictional time in `HH:MM` format.

## Assumptions and decisions
1. All supplied records are fictional practice data, not real services or appointments.
2. The supplied CSV is the source of truth; all 24 rows are displayed without renaming service names or changing field values.
3. Service IDs remain strings to preserve their identifier format.
4. Since the data dictionary does not identify a currency, prices are displayed as numeric “units” rather than assuming INR or another currency.
5. The CSV contains no missing values and no duplicate service IDs. No synthetic service records were added.
6. The booking form is a demonstration only. It validates input in the browser and displays a confirmation message; it does not send, store, or reserve an appointment.
7. The available time list is derived from the supplied `available_slot` values. A selected service can only be booked at its listed slot.
8. Customer name is collected only in the current page session and is not transmitted or persisted.

## Accessibility and responsive decisions
- Semantic landmarks, headings, navigation, labels, and native form controls are used.
- A skip link, visible keyboard focus, accessible names, status announcements, and descriptive validation messages are included.
- Layout changes from three columns to two and then one column at narrower widths.
- Reduced-motion preferences are respected.

## Validation
See `validation-results.csv` and `evidence/validation-log.txt`. The three required cases cover normal data, empty/missing data, and invalid/constraint-violating data. The tests are documented as logic/data checks; screenshots of the rendered website should be captured after opening it in a browser if your reviewer requires visual evidence.

## Limitations
- No backend, database, authentication, payment, calendar integration, email, or real booking is implemented.
- The supplied values are generic examples (`Sample A/B/C`) and do not describe actual services.
- There is no date field or capacity/slot inventory in the supplied data, so the demo cannot check date-specific availability or prevent two users selecting the same time.
- The booking confirmation is temporary browser feedback only.

## Optional automated data checks
If Node.js is installed, open a terminal in this folder and run `node tests/validate-data.js`. The script prints PASS/FAIL for the normal, empty-input and negative-duration cases.
