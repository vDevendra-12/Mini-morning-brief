import csv
import os
import sys
from pathlib import Path

import psycopg

from validation import parse_row

DEFAULT_CSV = Path(__file__).parent / "data" / "sample_prices.csv"
DEFAULT_DATABASE_URL = "postgres://postgres:postgres@localhost:5433/morning_brief"

SAVE_INSTRUMENT = """
    INSERT INTO instruments (symbol, name, sector)
    VALUES (%(symbol)s, %(name)s, %(sector)s)
    ON CONFLICT (symbol) DO UPDATE
    SET name = EXCLUDED.name, sector = EXCLUDED.sector
"""

# ON CONFLICT updates the existing row, so running the import twice never makes duplicates.
SAVE_PRICE = """
    INSERT INTO daily_prices (symbol, date, open, high, low, close, volume)
    VALUES (%(symbol)s, %(date)s, %(open)s, %(high)s, %(low)s, %(close)s, %(volume)s)
    ON CONFLICT (symbol, date) DO UPDATE
    SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low,
        close = EXCLUDED.close, volume = EXCLUDED.volume
"""


def read_rows(csv_path):
    """Return the good rows and a list of messages about the skipped ones."""
    good_rows = {}
    skipped = []

    with open(csv_path, newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        for raw in reader:
            label = f"line {reader.line_num} ({raw['symbol']} {raw['date'] or 'no date'})"
            try:
                row = parse_row(raw)
            except ValueError as error:
                skipped.append(f"{label}: {error}")
                continue

            key = (row["symbol"], row["date"])
            if key in good_rows:
                skipped.append(f"{label}: repeated row, kept the first one")
                continue
            good_rows[key] = row

    return list(good_rows.values()), skipped


def save_rows(rows, database_url):
    instruments = {row["symbol"]: row for row in rows}

    with psycopg.connect(database_url) as connection:
        with connection.cursor() as cursor:
            cursor.executemany(SAVE_INSTRUMENT, list(instruments.values()))
            cursor.executemany(SAVE_PRICE, rows)


def main():
    csv_path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_CSV
    database_url = os.environ.get("DATABASE_URL", DEFAULT_DATABASE_URL)

    rows, skipped = read_rows(csv_path)
    for message in skipped:
        print(f"Skipped {message}")

    save_rows(rows, database_url)
    print(f"Import finished: {len(rows)} rows saved, {len(skipped)} rows skipped")


if __name__ == "__main__":
    main()
