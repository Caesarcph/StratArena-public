"""Frozen EA-17774 October 2026 research replay.

Use Python 3.10 or later. Run with --help for local data and optional download
instructions. This copy preserves the source-derived diagnostic model used in
the case study. It places no orders and requires no third-party code.
"""
import argparse
from collections import Counter
from collections.abc import Iterable
from dataclasses import asdict, dataclass
from datetime import datetime
import hashlib
import json
import lzma
import math
from pathlib import Path
import struct
import time
from urllib.error import HTTPError
from urllib.request import urlopen


@dataclass(frozen=True)
class Tick:
    ordinal: int
    time_msc: int
    bid: int
    ask: int


ARCHIVE_SHA = "84919bc0d009d502ac135bf37d725fe911d88a268459cf2b99ec60bd5af5a7c7"
INITIAL_CASH_CENTS = 1_000_000
LEVERAGE = 100
START_LOT = 0.1
LOT_MULTIPLIER = 1.1
STOP_POINTS = 700
TARGET_POINTS = 940
TRAIL_PROFIT = 250
TRAIL_STEP = 110
BROKER_STOP_LEVEL = 20


@dataclass
class Position:
    entry_ordinal: int
    side: int
    price: int
    hundredth_lots: int
    stop: int
    target: int


def checked_lot(lots: float) -> float:
    """Normalize to two decimals, then apply the symbol's lot step and cap."""
    rounded = math.floor(lots * 100 + 0.5) / 100
    stepped = 0.01 * math.floor(rounded / 0.01)
    return min(201.0, stepped) if stepped >= 0.01 else 0.0


class Replay:
    def __init__(self, *, require_tp_distance: bool = False) -> None:
        self.cash_cents = self.equity_high_cents = INITIAL_CASH_CENTS
        self.last_side = 1  # Default MQL `tip` is 0, the buy-side marker.
        self.lot = START_LOT
        self.position: Position | None = None
        self.entries: list[dict] = []
        self.exits: list[dict] = []
        self.trails: list[dict] = []
        self.refusals: Counter[str] = Counter()
        self.require_tp_distance = require_tp_distance

    def open(self, tick: Tick, side: int, *, reason: str) -> bool:
        price = tick.ask if side == 1 else tick.bid
        # Init and reversal anchor stops to the opposing quote. A new
        # equity high keeps the direction, using its own opening quote.
        anchor = price
        if reason != "equity-high":
            anchor = tick.bid if side == 1 else tick.ask
        stop, target = anchor - side * STOP_POINTS, anchor + side * TARGET_POINTS
        mark = tick.bid if side == 1 else tick.ask
        units = round(self.lot * 100)
        required_margin = units * price / LEVERAGE
        if not units:
            self.refusals["zero-volume"] += 1
        elif self.cash_cents <= 0 or required_margin > self.cash_cents:
            self.refusals["margin"] += 1
        elif min(side * (mark - stop), side * (target - mark)) < BROKER_STOP_LEVEL:
            self.refusals["protection-distance"] += 1
        else:
            self.position = Position(tick.ordinal, side, price, units, stop, target)
            self.last_side = side
            self.entries.append({
                **asdict(self.position), "anchor": anchor, "reason": reason,
                "time_msc": tick.time_msc, "equity_high_cents": self.equity_high_cents,
            })
            return True
        return False

    def on_tick(self, tick: Tick) -> None:
        pos = self.position
        if pos is not None:
            mark = tick.bid if pos.side == 1 else tick.ask
            if pos.side * (mark - pos.stop) <= 0:
                self.close(tick, pos, mark, "stop")
            elif pos.side * (mark - pos.target) >= 0:
                self.close(tick, pos, pos.target, "target")
            else:
                self.trail(tick, pos, mark)
                return

        if self.cash_cents > self.equity_high_cents:
            self.equity_high_cents = self.cash_cents
            self.lot = checked_lot(START_LOT)
            self.open(tick, self.last_side, reason="equity-high")
        else:
            self.lot = checked_lot(self.lot * LOT_MULTIPLIER)
            self.open(tick, -self.last_side, reason="reversal")

    def close(self, tick: Tick, pos: Position, price: int, reason: str) -> None:
        pnl = pos.side * (price - pos.price) * pos.hundredth_lots
        self.cash_cents += pnl
        self.position = None
        self.exits.append({
            "entry_ordinal": pos.entry_ordinal, "ordinal": tick.ordinal,
            "time_msc": tick.time_msc, "price": price, "reason": reason, "pnl_cents": pnl,
        })

    def trail(self, tick: Tick, pos: Position, mark: int) -> None:
        if (pos.side * (mark - pos.price) <= TRAIL_PROFIT
                or pos.side * (mark - pos.stop) <= STOP_POINTS + TRAIL_STEP):
            return
        stop = mark - pos.side * STOP_POINTS
        if self.lot > START_LOT and pos.side * (stop - pos.price) > 0:
            self.lot /= LOT_MULTIPLIER
        # The native source ignores PositionModify's result. Test the
        # alternative broker behavior without undoing its lot adjustment.
        if self.require_tp_distance and pos.side * (pos.target - mark) < BROKER_STOP_LEVEL:
            self.refusals["trailing-target-distance"] += 1
            return
        pos.stop = stop
        self.trails.append({
            "entry_ordinal": pos.entry_ordinal, "ordinal": tick.ordinal,
            "time_msc": tick.time_msc, "stop": stop, "sizing_lot": self.lot,
        })


def replay(ticks: Iterable[Tick], start: int, end: int, *, require_tp_distance: bool = False) -> dict:
    state = Replay(require_tp_distance=require_tp_distance)
    count = 0
    for tick in ticks:
        if not start <= tick.time_msc < end:
            raise ValueError("Quote outside the frozen scoring interval")
        if not count:
            state.open(tick, -1, reason="initialization")
        else:
            state.on_tick(tick)
        count += 1
    if not count:
        raise ValueError("Expected a quote on which to initialize EA-17774")

    return {
        "quote_count": count,
        "initial_cash_cents": INITIAL_CASH_CENTS,
        "cash_cents": state.cash_cents,
        "equity_high_cents": state.equity_high_cents,
        "entries": state.entries,
        "exits": state.exits,
        "trailing_updates": state.trails,
        "model_refusals": dict(state.refusals),
        "open_at_end": asdict(state.position) if state.position else None,
    }



TICK_RECORD = struct.Struct(">3I2f")
HOUR_MS = 3_600_000
PROVIDER_URL = "https://www.dukascopy.com/datafeed/EURUSD/2026/09/"


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def timestamp_ms(iso):
    return int(datetime.fromisoformat(iso).timestamp()) * 1000


def load_original(hour, cache, fetch_missing):
    stamp = datetime.fromisoformat(hour["hour"])
    if stamp.utcoffset().total_seconds() != 0 or stamp.minute or stamp.second or stamp.microsecond:
        raise ValueError("Expected a UTC hour boundary")
    path = cache / stamp.strftime("%Y-%m-%d-%Hh_ticks.bi5")
    if path.is_file():
        raw = path.read_bytes()
    elif fetch_missing:
        # Serial, rate-limited requests. A provider refusal stops this run and
        # preserves the files already verified. No alternate host or retry.
        try:
            with urlopen(PROVIDER_URL + stamp.strftime("%d/%Hh_ticks.bi5"), timeout=30) as response:
                raw = response.read(hour["bytes"] + 1)
        except HTTPError as error:
            if error.code == 429:
                raise SystemExit("Dukascopy rate-limited the download. Verified hours remain in the quote directory. "
                                 "Resume later with the same directory.") from error
            raise
        time.sleep(0.5)
    else:
        raise FileNotFoundError(f"{path} is missing. Fetch it directly from Dukascopy or use --fetch-missing.")
    if len(raw) != hour["bytes"] or sha256(raw) != hour["sha256"]:
        raise ValueError(f"Original provider file differs from the frozen study: {path.name}")
    if not path.exists():
        path.write_bytes(raw)
    return raw


def verified_quotes(hours, cache, fetch_missing, start):
    ordinal = 0
    for hour in hours:
        raw = load_original(hour, cache, fetch_missing)
        decoded = lzma.decompress(raw)
        if len(decoded) != hour["count"] * TICK_RECORD.size:
            raise ValueError(f"Unexpected quote count in {hour['hour']}")
        origin = timestamp_ms(hour["hour"])
        previous_offset = -1
        for offset, ask, bid, _, _ in TICK_RECORD.iter_unpack(decoded):
            if not 0 <= offset < HOUR_MS or offset < previous_offset or not 0 < bid <= ask:
                raise ValueError(f"Unexpected quote in {hour['hour']}")
            previous_offset = offset
            ordinal += 1
            if origin + offset >= start:
                yield Tick(ordinal, origin + offset, bid, ask)


def summarized(run):
    return {
        "entries": len(run["entries"]),
        "exits": len(run["exits"]),
        "exit_reasons": dict(Counter(row["reason"] for row in run["exits"])),
        "model_refusals": run["model_refusals"],
        "updates": len(run["trailing_updates"]),
        "execution_sha256": sha256(json.dumps(run, sort_keys=True, separators=(",", ":")).encode()),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", type=Path, default=Path(__file__).with_name("manifest.json"))
    cli.add_argument("--quotes", type=Path, required=True, help="directory with original hourly .bi5 files")
    cli.add_argument("--fetch-missing", action="store_true", help="obtain missing files directly from Dukascopy")
    args = cli.parse_args()
    study = json.loads(args.manifest.read_bytes())
    if study["ea_source_archive_sha256"] != ARCHIVE_SHA:
        raise ValueError("This replay and its manifest identify different EA revisions")
    hours = study["hours"]
    stamps = [hour["hour"] for hour in hours]
    if stamps != sorted(set(stamps)) or len(hours) != study["verified_active_hours"]:
        raise ValueError("Invalid manifest chronology")
    if sum(hour["count"] for hour in hours) != study["quote_records"]:
        raise ValueError("Invalid manifest quote count")
    start = timestamp_ms(study["scored_from_utc"])
    end = timestamp_ms(study["scored_until_utc_exclusive"])
    midpoint = timestamp_ms(study["prefix_until_utc_exclusive"])
    if start != timestamp_ms(stamps[study["warmup_active_hours"]]) or end != timestamp_ms(stamps[-1]) + HOUR_MS:
        raise ValueError("Manifest boundaries do not match the study")
    if args.fetch_missing:
        args.quotes.mkdir(parents=True, exist_ok=True)
    ticks = list(verified_quotes(hours, args.quotes, args.fetch_missing, start))
    if len(ticks) != study["scored_quote_records"]:
        raise ValueError("Unexpected number of scored quotes")
    prefix = [tick for tick in ticks if tick.time_msc < midpoint]
    if len(prefix) != study["prefix_scored_quote_records"]:
        raise ValueError("Unexpected number of prefix quotes")
    cases = {"accept_unchanged_target": False, "check_target_distance": True}
    result = {}
    for name, enforce in cases.items():
        full = replay(ticks, start, end, require_tp_distance=enforce)
        truncated = replay(prefix, start, midpoint, require_tp_distance=enforce)
        for key in ("entries", "exits", "trailing_updates"):
            before = [event for event in full[key] if event["time_msc"] < midpoint]
            if before != truncated[key]:
                raise ValueError(f"The truncated replay changes {name} {key}")
        result[name] = summarized(full)
    if result != study["expected"]:
        raise ValueError("Execution results differ from the frozen study")
    print(json.dumps({"results": result, "prefix_matches": True}, indent=2))


if __name__ == "__main__":
    main()
