# Decisions

## Assumptions & Scope Choices
- **Database Choice**: I chose SQLite with Knex instead of PostgreSQL. The prompt stated "MongoDB or Postgres... Choosing something else is fine if you can justify it". SQLite is chosen because it requires absolutely zero configuration or external services to run locally, making it perfect for a 24-hour take-home task that needs to run cleanly on a reviewer's machine immediately after cloning.
- **Styling**: I chose Vanilla CSS rather than Tailwind or a UI framework to keep the project "human-made" and explicitly avoid over-engineering. It's clean, fast, and meets the criteria without adding build complexity.
- **Frontend State**: I used plain React state rather than Redux or Context API. The application is small enough that prop drilling or simple component state is sufficient and more maintainable for this scale.

## Calculation Formula
My calculation assumes that the "waste factor" applies to the area, then we calculate the base material and tear-off cost per square foot. Finally, the multipliers (like pitch and stories) are applied to that total base cost.
1. `Effective Area` = `Roof Area` * (1 + `Waste Factor`)
2. `Base Rate Sum` = Sum of all selected `rate_per_sqft` and `tear_off_per_sqft`
3. `Base Cost` = `Effective Area` * `Base Rate Sum`
4. `Multiplier Product` = Product of all selected `multipliers`
5. `Adjusted Cost` = `Base Cost` * `Multiplier Product`
6. `Estimate Low` = `Adjusted Cost` + `Permit Flat Fee`
7. `Estimate High` = `Estimate Low` * (1 + `Range Spread Pct`)

## What I Deliberately Did Not Build
- **User Authentication / Sessions**: I used a hardcoded basic auth check on the backend and frontend because the prompt explicitly stated "Basic auth is fine — this is not a security exercise". Implementing JWTs and user tables would add unnecessary complexity.
- **Form Validation Library**: I did not use Formik, React Hook Form, or Yup. HTML5 validation and simple Javascript checks are sufficient for a 4-step wizard.
- **Stretch Goals**: I focused entirely on a solid, working core flow. Shipping a highly polished core feature set is better than half-baked stretch goals in 24 hours.

## Handling the Seed Data
The seed data included previous leads with their estimate numbers. The instructions clarified I didn't need to perfectly reverse-engineer the client's previous math, so I defined a sensible construction cost formula as detailed above and loaded the seed config correctly.

## Questions for Dale
1. Are the multipliers (e.g., steep pitch = 1.3) intended to affect the material cost, the tear-off cost, or both? (Currently assuming both).
2. Do you want email notifications sent when a new lead is captured?

## Next Week
If I had another week, I would:
1. Implement PostgreSQL and a real authentication service (Auth0 or custom JWT).
2. Build a more robust CMS interface for adding entirely new questions and complex conditional logic (e.g., "If steep, ask about harness access").
3. Add full unit and integration tests (Jest + Cypress).
