"""Reproduce Quant Arena's fixed-snapshot 1Y/5Y Sharpe-rank comparison."""

import argparse
import itertools
import json
import math
import statistics
from hashlib import sha256
from pathlib import Path

WINDOWS = ("1Y", "5Y")
TOP_N = 10
SNAPSHOT = Path(__file__).with_name("snapshot.json")


def extract_snapshot(performance, catalog):
    strategies = catalog["strategies"]
    comparisons = []
    for symbol in performance["requiredInputSymbols"]:
        rows = []
        candidates = 0
        for strategy in sorted(strategies, key=lambda item: item["id"]):
            if strategy.get("mode") == "portfolio" or symbol not in strategy["instruments"]:
                continue
            candidates += 1
            strategy_id = strategy["id"]
            metrics = performance["strategies"].get(strategy_id, {}).get("metrics", {}).get(symbol, {})
            sharpe = []
            for window in WINDOWS:
                record = metrics.get(window, {})
                value = record.get("sharpe")
                if record.get("scoreEligible") is True and type(value) in (int, float) and math.isfinite(value):
                    sharpe.append(value)
            if len(sharpe) == len(WINDOWS):
                rows.append([strategy_id, *sharpe])
        comparisons.append({
            "symbol": symbol,
            "asOf": performance["marketData"][symbol]["asOf"],
            "singleMarketCandidates": candidates,
            "rows": rows,
        })
    return comparisons


def ranks_and_top(rows, column):
    ordered = sorted(rows, key=lambda row: (-row[column], row[0]))
    ranks = {}
    before = 0
    for _, tied in itertools.groupby(ordered, key=lambda row: row[column]):
        group = list(tied)
        midrank = before + (len(group) + 1) / 2
        for row in group:
            ranks[row[0]] = midrank
        before += len(group)
    # Ties take midranks for Spearman. Strategy ID resolves ties only for a
    # ten-member list, so the overlap has a fixed denominator.
    return ranks, [row[0] for row in ordered[:TOP_N]]


def analyze(comparisons):
    output = []
    for market in comparisons:
        rows = market["rows"]
        identifiers = [row[0] for row in rows]
        if len(rows) < TOP_N or len(identifiers) != len(set(identifiers)):
            raise ValueError(f"Invalid matched cohort for {market['symbol']}")
        rank_1y, top_1y = ranks_and_top(rows, 1)
        rank_5y, top_5y = ranks_and_top(rows, 2)
        # Pearson correlation of the midranks is Spearman's rho.
        rho = statistics.correlation([rank_1y[i] for i in identifiers], [rank_5y[i] for i in identifiers])
        output.append({
            "symbol": market["symbol"],
            "asOf": market["asOf"],
            "cohort": len(rows),
            "spearmanRho": round(rho, 12),
            "topTenOverlap": len(set(top_1y) & set(top_5y)),
            "rankMovedTenOrMore": sum(abs(rank_1y[i] - rank_5y[i]) >= 10 for i in identifiers),
            "oneYearLeader": {"id": top_1y[0], "rankInFiveYear": rank_5y[top_1y[0]]},
            "fiveYearLeader": {"id": top_5y[0], "rankInOneYear": rank_1y[top_5y[0]]},
        })
    return {
        "markets": output,
        "totalMatchedStrategyMarketPairs": sum(row["cohort"] for row in output),
        "topTenSlots": TOP_N * len(output),
        "commonTopTenSlots": sum(row["topTenOverlap"] for row in output),
        "sameLeaderMarkets": [row["symbol"] for row in output if row["oneYearLeader"]["id"] == row["fiveYearLeader"]["id"]],
    }


def verify_source(snapshot, source_dir):
    inputs = {}
    for filename in ("performance.json", "strategies.json"):
        raw = (source_dir / filename).read_bytes()
        if sha256(raw).hexdigest() != snapshot["source"]["files"][filename]["sha256"]:
            raise ValueError(f"Input fingerprint differs for {filename}")
        inputs[filename] = json.loads(raw)
    performance = inputs["performance.json"]
    if performance["updated"] != snapshot["source"]["buildDate"]:
        raise ValueError("Unexpected performance build date")
    # Markets recalculated after publication no longer match the pinned files.
    corrected = snapshot["source"].get("corrected", {})
    published = extract_snapshot(performance, inputs["strategies.json"])
    if [m for m in published if m["symbol"] not in corrected] != [m for m in snapshot["markets"] if m["symbol"] not in corrected]:
        raise ValueError("Frozen research rows differ from the published inputs")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", type=Path, default=SNAPSHOT, help="Frozen metrics snapshot")
    parser.add_argument("--source-dir", type=Path, help="Verify against the two byte-exact pinned public source JSON files")
    args = parser.parse_args()
    snapshot = json.loads(args.snapshot.read_bytes())
    if args.source_dir:
        verify_source(snapshot, args.source_dir)
    print(json.dumps(analyze(snapshot["markets"]), indent=2))


if __name__ == "__main__":
    main()
