# Mini Morning Brief

A small app for traders. You add stocks to a watchlist, and the app shows a short, fact-only brief for each one: what the price did, how the volume compares, and which rules were met. It never gives advice or predictions.

**Live link:** _add your Vercel link here_

## What it is built with

| Part | Technology | Folder |
| --- | --- | --- |
| Web app | Next.js, TypeScript, Tailwind CSS | `frontend/` |
| API and brief engine | NestJS, TypeScript, TypeORM | `backend/` |
| Data import job | Python | `backend/importer/` |
| Database | PostgreSQL 16 | runs in Docker |

## Run it locally

You only need Docker.

```bash
docker compose up --build
```

Then open:

- Web app: http://localhost:3000
- API: http://localhost:3001

This one command starts the database, creates the tables, loads the sample CSV and starts the web app. The watchlist is empty at first, so open **Watchlist** and add some stocks.

No `.env` file is needed for local use. To change the database name or password, copy `.env.example` to `.env` before the first start.

Useful commands:

```bash
docker compose run --rm importer   # run the import again
docker compose down                # stop everything
docker compose down -v             # stop and delete the data
```

## Run the tests

```bash
# Brief engine
cd backend
npm install
npm test

# Import job
cd backend/importer
pip install -r requirements.txt pytest
python -m pytest
```

## API

| Method | Path | What it does | Errors |
| --- | --- | --- | --- |
| GET | `/instruments` | Lists all stocks | |
| GET | `/watchlist` | Lists the stocks you follow | |
| POST | `/watchlist` | Adds a stock. Body: `{ "symbol": "ALPHAENG" }` | 400 invalid body, 404 unknown symbol, 409 already added |
| DELETE | `/watchlist/:symbol` | Removes a stock | 404 not in the watchlist |
| GET | `/brief?date=YYYY-MM-DD` | The brief for a date. Without a date it uses the latest one | 400 invalid date, 404 no data for that date |
| GET | `/health` | Used by Docker to check the API is running | |

## How bad rows are handled

The sample file has 445 rows. The import saves 441 and skips 4:

| Line | Row | Problem |
| --- | --- | --- |
| 145 | BHARATCHEM 2026-12-11 | Volume is missing |
| 153 | ALPHAENG 2026-11-04 | Exact repeat of an earlier row |
| 322 | CORALBANK, no date | Date is missing |
| 395 | EVERGREENFMCG 2026-12-04 | Close is -5, and the high is below the low |

**Why skip instead of fix?** The brief must be factual. Guessing a missing volume or price would put an invented number in the brief. Every skipped row is printed with its line number and reason, so someone can correct the source file and run the import again.

BHARATCHEM and EVERGREENFMCG also have a second, valid row for the same date. Those are saved, so neither stock loses a day. If two valid rows share a stock and date, the first is kept.

**Why is it safe to run twice?** The database allows one row per stock per date. The import uses `ON CONFLICT ... DO UPDATE`, so a second run updates rows instead of adding copies. All rows are saved in one transaction, so a failure never leaves half the data.

## Key design decisions

- **The brief engine is plain functions.** `backend/src/brief/brief.engine.ts` does not touch the database, so each rule is easy to test and change.
- **The brief is calculated on request.** Nothing is stored, so it is always correct after a watchlist change or a new import.
- **Flags use the exact values, not the rounded ones.** A move of 4.998% is shown as 5.00% but is still only a "Notable move", because the rule says 5% or more.
- **"Not enough history"** appears when a stock has fewer than 21 trading days up to the brief date (20 previous days plus the date itself). HORIZONAUTO has only 15.
- **A stock that did not trade on the brief date** gets a card saying so. The assignment does not cover this case. Showing an older price would be misleading. Example: GANGAPHARMA on 4 Dec 2026.
- **Cards without facts come last**, after stocks that have facts but no flags.
- **Tables are created by a migration**, which runs automatically when the API starts.
- **Colour is used only for flag levels.** Price direction uses ▲ and ▼, so red always means Critical.

## Optional extras included

The assignment asks for one or two at most, so there are two:

1. A date picker on the brief page to view earlier dates.
2. A sector summary showing how many watchlist stocks went up and down in each sector. Stocks without facts are not counted.

## Deploy for free

This uses Neon for the database, Render for the API and Vercel for the web app. Do the steps in this order.

1. **Neon:** create a project and copy its connection string.
2. **Render:** create a Web Service from the GitHub repository. Set the root directory to `backend` and the runtime to Docker. Add `DATABASE_URL` with the Neon connection string. The tables are created when it starts.
3. **Load the data** from your computer:
   ```bash
   docker compose build importer
   docker compose run --rm --no-deps -e DATABASE_URL="your Neon connection string" importer
   ```
4. **Vercel:** import the same repository. Set the root directory to `frontend`. Add `NEXT_PUBLIC_API_URL` with the Render address, without a slash at the end.
5. **Render again:** add `WEB_ORIGIN` with the Vercel address, without a slash at the end. This lets the browser call the API.

A free API may go to sleep when nobody uses it, which makes the first page load slow.

## What I would improve with more time

- API tests that run against a real test database.
- One database query for all watchlist stocks. Today there is one small query per stock, which is fine for 8 stocks but not for hundreds.
- A date picker that only offers dates with data.
- Saving skipped rows in a table, so they can be reviewed later.
- User accounts, so each person has their own watchlist.

## Time spent

_Add roughly how long you spent here._
