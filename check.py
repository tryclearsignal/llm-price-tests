"""Recalculate the examples, optionally checking a file of {case: USD} quotes."""
import json
from decimal import Decimal, InvalidOperation
from pathlib import Path
import sys

if len(sys.argv) > 2:
    sys.exit("Usage: python3 -I check.py [estimates.json]")
tests = json.loads(Path(__file__).with_name("cases.json").read_text(encoding="utf-8"))["cases"]
names = {r["case"] for r in tests}
if not tests or len(names) != len(tests):
    sys.exit("Cases must be present and unique")


def unique(items):
    if len(dict(items)) != len(items):
        sys.exit("Duplicate case")
    return dict(items)


compare = len(sys.argv) == 2
values = {}
if compare:
    values = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"),
                        parse_float=Decimal, object_pairs_hook=unique)
    if not isinstance(values, dict) or not values or not set(values) <= names:
        sys.exit("Give at least one estimate, using exact case names")

mismatches = 0
for row in tests:
    name = row["case"]
    expected = Decimal(row["expected_usd"])
    rates = row["usd_per_million"]
    calculated = sum(count * Decimal(rates[field]) for field, count in
                     row["tokens"].items() if count) / 1_000_000
    if expected != calculated:
        sys.exit(f"{name}: reference total differs")
    if not compare:
        print(f"{name:20} {expected} USD")
    elif name in values:
        try:
            estimate = Decimal(str(values[name]))
        except (InvalidOperation, ValueError):
            sys.exit(f"{name}: expected a decimal dollar amount")
        if not estimate.is_finite() or estimate < 0:
            sys.exit(f"{name}: expected a finite, non-negative amount")
        if abs(estimate - expected) > Decimal("0.000000000001"):
            mismatches += 1
            print(f"{name}: got {estimate} USD, expected {expected} USD")
if compare:
    print(f"{len(values)} compared, {mismatches} different, {len(names)-len(values)} skipped")
else:
    print(f"{len(tests)} reference totals verified. No external estimates supplied.")
sys.exit(bool(mismatches))
