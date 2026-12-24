#!/usr/bin/env python3
"""Write Cline (VS Code) session costs into ai-log/COSTS.md.

Cline's VS Code extension has no user hooks and no /cost command, but it saves
every session's usage locally:

    ~/.cline/data/sessions/<session_id>/<session_id>.json

with metadata.totalCost, tokensIn, tokensOut, cacheReads and the model name.
This script keeps only sessions whose workspace_root is this repository, takes
the per-request metrics (ts + cost + tokens) from the messages files (deduped
by ts, because continued sessions repeat the whole history) and writes one
auto row per local request day into ai-log/COSTS.md, then recomputes the
**Jami:** totals line.

Run it at the end of a session (also part of the end-of-session check):
    python3 scripts/log_cost.py --phase 1

Options:
    --phase N            phase label for the newest day's row
    --hours H            override the time in hours for the newest day's row (what the developer says)
    --sessions-dir DIR   override the Cline sessions directory

It never reads API keys or .env, makes no network requests, and never invents
numbers: a day without requests for this repo gets no row. Time comes from
the journal entries: gaps longer than 1 hour count as breaks and are skipped;
if no working gap remains the cell says "unknown" unless --hours is given.
Manual rows (no "auto:" mark) are never overwritten and may repeat a date
(e.g. a day split between two phases: 2026-12-19 3 and 4).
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


def collect_requests(sessions):
    """All per-request metrics for this workspace, deduplicated by timestamp.

    Cline copies the whole conversation history into continued sessions, so the
    same request appears in several messages files; ts is unique per request,
    so requests are keyed by ts. Returns a list sorted by ts.
    """
    requests = {}
    for session in sessions:
        try:
            with open(session["messages_path"], encoding="utf-8") as f:
                payload = json.load(f) or {}
        except (OSError, json.JSONDecodeError):
            continue
        for message in payload.get("messages") or []:
            metrics = message.get("metrics") or {}
            ts = message.get("ts")
            if not metrics or not isinstance(ts, (int, float)) or ts in requests:
                continue
            cache = int(metrics.get("cacheReadTokens") or 0)
            requests[ts] = {
                "ts": ts,
                "cost": float(metrics.get("cost") or 0),
                "tokens_in": int(metrics.get("inputTokens") or 0) - cache,
                "tokens_out": int(metrics.get("outputTokens") or 0),
                "cache_reads": cache,
            }
    return [requests[ts] for ts in sorted(requests)]


def session_for_request(ts_ms, sessions):
    """The session whose time window contains this request timestamp (or None)."""
    ts = dt.datetime.fromtimestamp(ts_ms / 1000, tz=dt.timezone.utc)
    for session in sorted(sessions, key=lambda s: s["started"]):
        if session["started"] <= ts and (session["ended"] is None or ts <= session["ended"]):
            return session
    return None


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
        sessions.append({
            "id": data.get("session_id") or Path(meta_path).stem,
            "started": started,
            "ended": parse_iso(data.get("ended_at")),
            "provider": data.get("provider") or "",
            "model": data.get("model") or meta.get("modelId") or "",
            "source": data.get("source") or "vscode",
            "messages_path": meta_path[:-5] + ".messages.json",
        })
    return sessions


MAX_BREAK_MIN = 60


def journal_hours(date: str):
    """Active hours between consecutive entries of ai-log/sessions/<date>.md.

    Gaps up to MAX_BREAK_MIN minutes count as working time; longer gaps are
    breaks (e.g. the developer left) and are skipped. Returns None (written as
    "unknown") when no working gap remains; the developer can pass --hours.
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
        if gap <= MAX_BREAK_MIN:
            minutes += gap
    if minutes <= 0:
        return None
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


def build_row(date: str, requests, sessions, phase: str, hours=None) -> str:
    owners = {}
    for request in requests:
        owner = session_for_request(request["ts"], sessions)
        sid = owner["id"] if owner else "?"
        owners[sid] = owners.get(sid, 0.0) + request["cost"]
    meta_session = session_for_request(max(r["ts"] for r in requests), sessions) or sessions[0]
    provider = PROVIDERS.get(meta_session["provider"], meta_session["provider"].title() or "?")
    source = SOURCES.get(meta_session["source"], meta_session["source"])
    tool = f"Cline ({source}) · {provider} · " + (meta_session["model"] or "?")
    if hours is None:
        hours = journal_hours(date)
    hours_cell = f"{hours:.1f}" if hours is not None else "unknown"
    cost = sum(r["cost"] for r in requests)
    tokens_in = sum(r["tokens_in"] for r in requests)
    tokens_out = sum(r["tokens_out"] for r in requests)
    cache_reads = sum(r["cache_reads"] for r in requests)
    ids = ", ".join(f"{sid} (${owners[sid]:.4f})" for sid in sorted(owners))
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
    manual = {}
    autos = {}
    for line in lines[start:end]:
        cells = split_row(line)
        if cells and DATE_RE.match(cells[0]):
            if AUTO_MARK in line:
                autos[cells[0]] = line
            else:
                manual.setdefault(cells[0], []).append(line)
    for date, line in new_rows.items():
        if date in manual:
            print(f"skip {date}: manual row(s) exist (not overwritten)")
            continue
        autos[date] = line
    data_lines = []
    for date in sorted(set(manual) | set(autos)):
        if date in manual:
            data_lines.extend(manual[date])
        else:
            data_lines.append(autos[date])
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
    requests = collect_requests(sessions)
    if not requests:
        print(f"No request metrics for this workspace ({ROOT}) — nothing to do.")
        return

    by_date = {}
    for request in requests:
        day = dt.datetime.fromtimestamp(request["ts"] / 1000).strftime("%Y-%m-%d")
        by_date.setdefault(day, []).append(request)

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
        new_rows[day] = build_row(day, by_date[day], sessions, phase, override)
        print(f"{day}: {len(by_date[day])} request(s) -> {new_rows[day]}")
    write_costs(new_rows)


if __name__ == "__main__":
    main()

