from datetime import date
from decimal import Decimal, InvalidOperation

TEXT_COLUMNS = ["symbol", "name", "sector"]
PRICE_COLUMNS = ["open", "high", "low", "close"]


def parse_row(raw):
    """Turn one CSV row into clean values, or raise ValueError saying what is wrong."""
    row = {"date": parse_date(raw["date"])}

    for column in TEXT_COLUMNS:
        row[column] = parse_text(raw[column], column)
    for column in PRICE_COLUMNS:
        row[column] = parse_price(raw[column], column)
    row["volume"] = parse_volume(raw["volume"])

    check_price_range(row)
    return row


def parse_date(text):
    if not text:
        raise ValueError("date is missing")
    try:
        return date.fromisoformat(text)
    except ValueError:
        raise ValueError(f"date is not valid: {text}")


def parse_text(text, column):
    if not text:
        raise ValueError(f"{column} is missing")
    return text


def parse_price(text, column):
    if not text:
        raise ValueError(f"{column} is missing")
    try:
        price = Decimal(text)
    except InvalidOperation:
        raise ValueError(f"{column} is not a number: {text}")
    if not price.is_finite() or price <= 0:
        raise ValueError(f"{column} must be above 0: {text}")
    return price


def parse_volume(text):
    if not text:
        raise ValueError("volume is missing")
    try:
        volume = int(text)
    except ValueError:
        raise ValueError(f"volume is not a whole number: {text}")
    if volume < 0:
        raise ValueError(f"volume cannot be negative: {text}")
    return volume


def check_price_range(row):
    if row["high"] < max(row["open"], row["low"], row["close"]):
        raise ValueError("high is lower than another price of the day")
    if row["low"] > min(row["open"], row["close"]):
        raise ValueError("low is higher than another price of the day")
