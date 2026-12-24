import pytest

from import_prices import DEFAULT_CSV, read_rows
from validation import parse_row

GOOD_ROW = {
    "date": "2026-12-17",
    "symbol": "TEST",
    "name": "Test Ltd",
    "sector": "IT",
    "open": "100",
    "high": "110",
    "low": "95",
    "close": "105.5",
    "volume": "1000",
}


def test_good_row_is_accepted():
    row = parse_row(GOOD_ROW)

    assert str(row["date"]) == "2026-12-17"
    assert row["volume"] == 1000


@pytest.mark.parametrize(
    "column, value, message",
    [
        ("date", "", "date is missing"),
        ("date", "2026-02-30", "date is not valid"),
        ("symbol", "", "symbol is missing"),
        ("close", "-5", "close must be above 0"),
        ("close", "abc", "close is not a number"),
        ("close", "NaN", "close must be above 0"),
        ("volume", "", "volume is missing"),
        ("volume", "12.5", "volume is not a whole number"),
        ("volume", "-1", "volume cannot be negative"),
        ("high", "90", "high is lower"),
        ("low", "101", "low is higher"),
    ],
)
def test_bad_row_is_rejected(column, value, message):
    with pytest.raises(ValueError, match=message):
        parse_row({**GOOD_ROW, column: value})


def test_sample_file_skips_the_four_problem_rows():
    rows, skipped = read_rows(DEFAULT_CSV)

    assert len(rows) == 441
    assert len(skipped) == 4
    assert len({(row["symbol"], row["date"]) for row in rows}) == 441
