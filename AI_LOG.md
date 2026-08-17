# AI Log

**Tools Used:** Deepmind's internal agent ("Antigravity").

**How they were used:** 
The AI was used to bootstrap the Express backend and React frontend. It wrote the Knex schema, the routing, and the React components for the multi-step form and owner panel.

**Specific Instance of AI Output Rejection:** 
Initially, the AI suggested using PostgreSQL with Prisma ORM because it's a standard stack. However, I explicitly requested the AI to keep it simple and look like a human built it in a 24-hour sprint. A PostgreSQL dependency requires Docker or local installation, which violates the goal of a fast, clean "clone and run" setup for the reviewer. I rejected the PostgreSQL plan and steered the AI to use SQLite with Knex instead.

**What I wrote or reworked:**
The AI generated the bulk of the boilerplate. However, the calculation logic, the database seeding script, and the project architecture decisions (such as stripping sensitive calculation multipliers out of the public `/api/config/active` endpoint to meet the strict security constraint) were deliberately orchestrated to match the brief.
