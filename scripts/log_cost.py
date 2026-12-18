#!/usr/bin/env python3
"""Write Cline (VS Code) session costs into ai-log/COSTS.md.

Cline's VS Code extension has no user hooks and no /cost command, but it saves
every session's usage locally:

    ~/.cline/data/sessions/<session_id>/<session_id>.json

with metadata.totalCost, tokensIn, tokensOut, cacheReads and the model name.
This script keeps only sessions whose workspace_root is this repository,
aggregates them per local day and writes one auto row per day into
ai-log/COSTS.md, then recomputes the **Jami:** totals line.

Run it at the end of a session (also part of the end-of-session check):
    python3 scripts/log_cost.py --phase 1

Options:
    --phase N            phase label for the newest day's row
    --hours H            override the time in hours for the newest day's row (what the developer says)
    --sessions-dir DIR   override the Cline sessions directory

It never reads API keys or .env, makes no network requests, and never invents
numbers: a day without Cline sessions for this repo gets no row. Time comes
from the journal entries; a gap longer than 60 minutes counts as a break and
the time is written as "unknown" unless --hours is given.
"""
import argparse
import datetime as dt
import glob
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COSTS = ROOT / "ai-log" / "COSTS.md"
JOURNAL_DIR = ROOT / "ai-log" / "sessions"
TODOS = ROOT / "TODOS.md"
AUTO_MARK = "auto: scripts/log_cost.py"
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
PROVIDERS = {"openrouter": "OpenRouter", "anthropic": "Anthropic", "openai": "OpenAI", "gemini": "Gemini"}
SOURCES = {"vscode": "VS Code", "cli": "CLI", "sdk": "SDK"}


def norm_path(value: str) -> str:
    return os.path.normcase(os.path.normpath(os.path.abspath(value)))


def parse_iso(value):
    if not value:
        return None
    try:
        return dt.datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None


def default_sessions_dir() -> Path:
    return Path.home() / ".cline" / "data" / "sessions"


def session_own_usage(meta_path, started, ended):
    """Sum the per-request metrics that fall inside this session's time window.

    Cline writes the whole conversation history into a continued session, and
    its metadata.totalCost is cumulative over that history, so adding the
    totals of two sessions double-counts. The messages file keeps a cost and
    token metrics for every request (ts + metrics), so summing only the
    requests between started_at and ended_at gives this session's own usage.
    Returns None when the messages file or metrics are missing.
    """
    messages_path = meta_path[:-5] + ".messages.json"
    try:
        with open(messages_path, encoding="utf-8") as f:
            payload = json.load(f) or {}
    except (OSError, json.JSONDecodeError):
        return None
    start_ms = int(started.timestamp() * 1000)
    end_ms = int(ended.timestamp() * 1000) if ended else None
    cost = tokens_in = tokens_out = cache_reads = 0
    found = False
    for message in payload.get("messages") or []:
        metrics = message.get("metrics") or {}
        ts = message.get("ts")
        if not metrics or not isinstance(ts, (int, float)):
            continue
        if ts < start_ms or (end_ms is not None and ts > end_ms):
            continue
        found = True
        cache = int(metrics.get("cacheReadTokens") or 0)
        cost += float(metrics.get("cost") or 0)
        tokens_in += int(metrics.get("inputTokens") or 0) - cache
        tokens_out += int(metrics.get("outputTokens") or 0)
        cache_reads += cache
    if not found:
        return None
    return {"cost": cost, "tokens_in": tokens_in, "tokens_out": tokens_out, "cache_reads": cache_reads}


def load_sessions(sessions_dir: Path):
    sessions = []
    for meta_path in sorted(glob.glob(str(sessions_dir / "*" / "*.json"))):
        if meta_path.endswith(".messages.json"):
            continue
        try:
            with open(meta_path, encoding="utf-8") as f:
                data = json.load(f)
        except (OSError, json.JSONDecodeError):
            continue
        workspace = data.get("workspace_root") or data.get("cwd") or ""
        if norm_path(workspace) != norm_path(str(ROOT)):
            continue
        started = parse_iso(data.get("started_at"))
        if not started:
            continue
        meta = data.get("metadata") or {}
        usage = meta.get("usage") or {}
        ended = parse_iso(data.get("ended_at"))
        own = session_own_usage(meta_path, started, ended)
        sessions.append({
            "id": data.get("session_id") or Path(meta_path).stem,
            "started": started,
            "ended": ended,
            "provider": data.get("provider") or "",
            "model": data.get("model") or meta.get("modelId") or "",
            "source": data.get("source") or "vscode",
            "cost": float(own["cost"]) if own else float(meta.get("totalCost") or usage.get("totalCost") or 0),
            "tokens_in": int(own["tokens_in"]) if own else int(meta.get("tokensIn") or 0),
            "tokens_out": int(own["tokens_out"]) if own else int(meta.get("tokensOut") or 0),
            "cache_reads": int(own["cache_reads"]) if own else int(meta.get("cacheReads") or 0),
        })
    return sessions


MAX_BREAK_MIN = 60


def journal_hours(date: str):
    """Active hours between consecutive entries of ai-log/sessions/<date>.md.

    A gap longer than MAX_BREAK_MIN minutes is a break: we cannot know how long
    the developer actually worked, so return None (written as "unknown") instead
    of counting wall-clock time. The developer can pass --hours to override.
    """
    path = JOURNAL_DIR / f"{date}.md"
    if not path.is_file():
        return None
    times = []
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^##\s+(\d{1,2}):(\d{2})", line.strip())
        if m:
            times.append(int(m.group(1)) * 60 + int(m.group(2)))
    if len(times) < 2:
        return None
    minutes = 0
    for prev, cur in zip(times, times[1:]):
        gap = cur - prev
        if gap < 0:
            gap += 24 * 60
        if gap > MAX_BREAK_MIN:
            return None
        minutes += gap
    return max(0.1, round(minutes / 60, 1))


def phase_from_todos() -> str:
    if not TODOS.is_file():
        return "?"
    text = TODOS.read_text(encoding="utf-8")
    m = re.search(r"^## Now\s*\n(.*?)(?=^## |\Z)", text, flags=re.M | re.S)
    body = m.group(1) if m else text
    m2 = re.search(r"Phase\s+(\d+)", body)
    return m2.group(1) if m2 else "?"


def split_row(line: str):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def table_bounds(lines):
    """Return (start, end): slice of data rows between the header and the next non-row line."""
    for i, line in enumerate(lines):
        if line.strip().startswith("| Sana |"):
            start = i + 2
            end = start
            while end < len(lines) and lines[end].strip().startswith("|"):
                end += 1
            return start, end
    return None, None


def existing_auto_phases():
    phases = {}
    if not COSTS.is_file():
        return phases
    lines = COSTS.read_text(encoding="utf-8").splitlines()
    start, end = table_bounds(lines)
    if start is None:
        return phases
    for line in lines[start:end]:
        cells = split_row(line)
        if len(cells) >= 3 and DATE_RE.match(cells[0]) and AUTO_MARK in line:
            phases[cells[0]] = cells[2]
    return phases


def build_row(date: str, sessions, phase: str, hours=None) -> str:
    models = []
    for s in sessions:
        if s["model"] and s["model"] not in models:
            models.append(s["model"])
    provider = PROVIDERS.get(sessions[0]["provider"], sessions[0]["provider"].title() or "?")
    source = SOURCES.get(sessions[0]["source"], sessions[0]["source"])
    tool = f"Cline ({source}) · {provider} · " + " + ".join(models or ["?"])
    if hours is None:
        hours = journal_hours(date)
    hours_cell = f"{hours:.1f}" if hours is not None else "unknown"
    cost = sum(s["cost"] for s in sessions)
    tokens_in = sum(s["tokens_in"] for s in sessions)
    tokens_out = sum(s["tokens_out"] for s in sessions)
    cache_reads = sum(s["cache_reads"] for s in sessions)
    ids = ", ".join(f"{s['id']} (${s['cost']:.4f})" for s in sorted(sessions, key=lambda s: s["id"]))
    note = f"{AUTO_MARK} · sessions: {ids} · cacheReads: {cache_reads:,}"
    return (f"| {date} | {tool} | {phase} | {hours_cell} | "
            f"{tokens_in:,} / {tokens_out:,} | ${cost:.4f} | {note} |")


def fmt_hours(hours: float) -> str:
    text = f"{hours:.1f}".rstrip("0").rstrip(".")
    return text or "0"


def fmt_money(cost: float) -> str:
    return "$0" if abs(cost) < 1e-9 else f"${cost:.4f}"


def totals(data_lines):
    hours, tokens, cost = 0.0, 0, 0.0
    hours_known = True
    for line in data_lines:
        cells = split_row(line)
        if len(cells) < 6:
            continue
        try:
            hours += float(cells[3].replace(",", "."))
        except ValueError:
            hours_known = False
        try:
            left, right = cells[4].split("/")
            tokens += int(left.replace(",", "").strip() or 0) + int(right.replace(",", "").strip() or 0)
        except ValueError:
            pass
        try:
            cost += float(cells[5].replace("$", "").replace(",", ""))
        except ValueError:
            pass
    return (hours if hours_known else None), tokens, cost


def write_costs(new_rows):
    lines = COSTS.read_text(encoding="utf-8").splitlines()
    start, end = table_bounds(lines)
    if start is None:
        raise SystemExit("ai-log/COSTS.md: table header '| Sana |' not found")
    rows = {}
    for line in lines[start:end]:
        cells = split_row(line)
        if cells and DATE_RE.match(cells[0]):
            rows[cells[0]] = line
    for date, line in new_rows.items():
        if date in rows and AUTO_MARK not in rows[date]:
            print(f"skip {date}: row exists and is manual (not overwritten)")
            continue
        rows[date] = line
    data_lines = [rows[d] for d in sorted(rows)]
    hours, tokens, cost = totals(data_lines)
    hours_text = fmt_hours(hours) if hours is not None else "unknown"
    total_line = f"**Jami:** {hours_text} soat · {tokens:,} token · {fmt_money(cost)}"
    rest = lines[end:]
    while rest and not rest[0].strip():
        rest.pop(0)
    for i, line in enumerate(rest):
        if line.strip().startswith("**Jami:**"):
            rest[i] = total_line
            break
    else:
        rest.append(total_line)
    out = lines[:start] + data_lines + [""] + rest
    COSTS.write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
    print(f"ai-log/COSTS.md updated: {len(data_lines)} row(s) · {total_line}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Log Cline (VS Code) session costs into ai-log/COSTS.md")
    parser.add_argument("--phase", help="phase label for the newest day's row, e.g. 1")
    parser.add_argument("--hours", type=float, help="override the time in hours for the newest day's row (what the developer says)")
    parser.add_argument("--sessions-dir", help="Cline sessions directory (default: ~/.cline/data/sessions)")
    args = parser.parse_args()

    sessions_dir = Path(args.sessions_dir).expanduser() if args.sessions_dir else default_sessions_dir()
    if not sessions_dir.is_dir():
        print(f"No Cline sessions directory at {sessions_dir} — nothing to do.")
        return
    sessions = load_sessions(sessions_dir)
    if not sessions:
        print(f"No Cline sessions for this workspace ({ROOT}) — nothing to do.")
        return

    by_date = {}
    for session in sessions:
        day = session["started"].astimezone().strftime("%Y-%m-%d")
        by_date.setdefault(day, []).append(session)

    known_phases = existing_auto_phases()
    newest = max(by_date)
    new_rows = {}
    for day in sorted(by_date):
        if args.phase and day == newest:
            phase = args.phase
        elif day in known_phases:
            phase = known_phases[day]
        else:
            phase = phase_from_todos()
        override = args.hours if (args.hours and day == newest) else None
        new_rows[day] = build_row(day, by_date[day], phase, override)
        print(f"{day}: {len(by_date[day])} session(s) -> {new_rows[day]}")
    write_costs(new_rows)


if __name__ == "__main__":
    main()

