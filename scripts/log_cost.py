#!/usr/bin/env python3
"""Write Cline (VS Code) session costs into ai-log/COSTS.md.

Cline's VS Code extension has no user hooks and no /cost command, but it saves
every session's usage locally:

    ~/.cline/data/sessions/<session_id>/<session_id>.json

with metadata.totalCost, tokensIn, tokensOut, cacheReads and the model name.
This script keeps only sessions whose workspace_root is this repository, takes
the per-request metrics (ts + cost + tokens) from the messages files (deduped
by ts, because continued sessions repeat the whole history) and writes:

1. one auto row per local request day in the daily table, then recomputes the
   **Jami:** totals line at the bottom;
2. the «Fazalar bo'yicha» block (between the phases markers): the same
   deduplicated requests grouped by PHASE_SPANS (local time), so every phase
   (1-2, 3, 4, 5, ...) gets its own time, tokens and cost. Both views must add
   up to the same total — the script warns when they do not.

Run it at the end of a session (also part of the end-of-session check):
    python3 scripts/log_cost.py

Options:
    --phase LABEL         override the phase label of the newest day's row
    --hours H             override the time in hours for the newest day's row (what the developer says)
    --phase-hours H       override the time in hours for the last (open) phase (what the developer says)
    --sessions-dir DIR    override the Cline sessions directory

It never reads API keys or .env, makes no network requests, and never invents
numbers: a day without requests for this repo gets no row. Time comes from
the journal entries: gaps longer than 1 hour count as breaks and are skipped;
if no working gap remains the cell says "unknown" unless --hours/--phase-hours
is given. Manual rows (no "auto:" mark) are never overwritten and may repeat a
date (e.g. a day split between two phases: 2026-12-19 3 and 4). Phase
boundaries live in PHASE_SPANS — append one line when the next phase starts.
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
PHASE_SPANS = [
    # (label, name, start, end) in LOCAL time; None = open-ended on that side.
    # Append a line when the next phase starts (the Phase 5 end is the Phase 6 start).
    ("1-2", "Brainstorm + Research", None, dt.datetime(2026, 12, 19, 0, 0, 0)),
    ("3", "Planning", dt.datetime(2026, 12, 19, 0, 0, 0), dt.datetime(2026, 12, 19, 7, 21, 25)),
    ("4", "Build (Stage 1-6)", dt.datetime(2026, 12, 19, 7, 21, 25), dt.datetime(2026, 12, 26, 16, 46, 41)),
    ("5", "Ship", dt.datetime(2026, 12, 26, 16, 46, 41), None),
]
PHASE_MARK_START = "<!-- phases:start -->"
PHASE_MARK_END = "<!-- phases:end -->"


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


def phase_of(moment: dt.datetime):
    """(label, name) of the PHASE_SPANS entry that contains a local datetime."""
    for label, name, start, end in PHASE_SPANS:
        if (start is None or moment >= start) and (end is None or moment < end):
            return label, name
    return "?", "?"


def day_phase_label(requests) -> str:
    """Phase label(s) of one local day's requests, e.g. "4" or "4-5"."""
    labels = []
    for request in requests:
        label, _ = phase_of(dt.datetime.fromtimestamp(request["ts"] / 1000))
        if label not in labels:
            labels.append(label)
    return "-".join(labels)


def all_journal_entries():
    """Every `## HH:MM` heading of ai-log/sessions/YYYY-MM-DD.md as a local datetime."""
    entries = []
    for path in sorted(JOURNAL_DIR.glob("*.md")):
        m = re.match(r"^(\d{4}-\d{2}-\d{2})\.md$", path.name)
        if not m:
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            t = re.match(r"^##\s+(\d{1,2}):(\d{2})", line.strip())
            if t:
                entries.append(dt.datetime.fromisoformat(
                    f"{m.group(1)}T{int(t.group(1)):02d}:{t.group(2)}:00"))
    return sorted(entries)


def span_hours(entries, start, end):
    """Active hours between journal entries inside [start, end) — the journal_hours rule."""
    inside = [t for t in entries
              if (start is None or t >= start) and (end is None or t < end)]
    if len(inside) < 2:
        return None
    minutes = 0
    for prev, cur in zip(inside, inside[1:]):
        gap = (cur - prev).total_seconds() / 60.0
        if 0 <= gap <= MAX_BREAK_MIN:
            minutes += gap
    if minutes <= 0:
        return None
    return max(0.1, round(minutes / 60, 1))


def span_period(start, end) -> str:
    if start is None:
        return f"– {end:%m-%d %H:%M}"
    if end is None:
        return f"{start:%m-%d %H:%M} → hozir"
    if start.date() == end.date():
        return f"{start:%m-%d %H:%M}–{end:%H:%M}"
    return f"{start:%m-%d %H:%M} → {end:%m-%d %H:%M}"


def render_phase_block(requests, entries, open_phase_hours=None):
    """(lines, total_cost) of the «Fazalar bo'yicha» block, markers included."""
    lines = [
        PHASE_MARK_START,
        "## Fazalar bo'yicha",
        "",
        "> `scripts/log_cost.py` hisoblaydi: `ts` bo'yicha takrorlarsiz so'rovlar (kunlik jadval "
        "bilan bir xil manba) faza chegaralari bo'yicha yig'iladi; vaqt — jurnal usuli "
        "(ketma-ket yozuvlar orasidagi ≤60 daqiqalik oraliqlar). Yig'indi kunlik jadvalning "
        "`**Jami:**` qatoriga teng bo'lishi kerak.",
        "",
        "| Faza | Davr | So'rovlar | Vaqt (soat) | Tokenlar (in / out) | Cache (o'qish) | Narx ($) | Izoh |",
        "|---|---|---:|---:|---:|---:|---:|---|",
    ]
    tot = {"n": 0, "hours": 0.0, "tin": 0, "tout": 0, "cache": 0, "cost": 0.0}
    hours_known = True
    for label, name, start, end in PHASE_SPANS:
        inside = [
            r for r in requests
            if (start is None or dt.datetime.fromtimestamp(r["ts"] / 1000) >= start)
            and (end is None or dt.datetime.fromtimestamp(r["ts"] / 1000) < end)
        ]
        cost = sum(r["cost"] for r in inside)
        tin = sum(r["tokens_in"] for r in inside)
        tout = sum(r["tokens_out"] for r in inside)
        cache = sum(r["cache_reads"] for r in inside)
        hours = span_hours(entries, start, end)
        if end is None and open_phase_hours is not None:
            hours = open_phase_hours
        notes = []
        if end is None:
            notes.append("ochiq — davom etmoqda")
        if hours is None:
            hours_known = False
            if inside:
                notes.append("jurnalda ≥2 yozuv yo'q")
        hours_cell = f"{hours:.1f}" if hours is not None else "unknown"
        lines.append(
            f"| {label} {name} | {span_period(start, end)} | {len(inside):,} | {hours_cell} | "
            f"{tin:,} / {tout:,} | {cache:,} | ${cost:.4f} | {'; '.join(notes)} |")
        tot["n"] += len(inside)
        tot["tin"] += tin
        tot["tout"] += tout
        tot["cache"] += cache
        tot["cost"] += cost
        if hours is not None:
            tot["hours"] += hours
    total_hours = f"{tot['hours']:.1f}" if hours_known else f"{tot['hours']:.1f} + unknown"
    lines.append(
        f"| **Jami** | | {tot['n']:,} | {total_hours} | {tot['tin']:,} / {tot['tout']:,} | "
        f"{tot['cache']:,} | ${tot['cost']:.4f} | |")
    lines.append(PHASE_MARK_END)
    return lines, tot["cost"]


def write_phase_block(requests, open_phase_hours=None) -> None:
    """Rewrite the «Fazalar bo'yicha» block in COSTS.md (insert it on first run)."""
    lines = COSTS.read_text(encoding="utf-8").splitlines()
    block, phase_cost = render_phase_block(requests, all_journal_entries(), open_phase_hours)
    start, end = table_bounds(lines)
    if start is not None:
        _, _, day_cost = totals(lines[start:end])
        if abs(day_cost - phase_cost) > 0.001:
            block.insert(len(block) - 1,
                         f"⚠ Kunlik jadval jami (${day_cost:.4f}) bilan farq: ${phase_cost:.4f} — "
                         "`scripts/log_cost.py` ni qayta ishga tushiring.")
            print(f"warning: daily total ${day_cost:.4f} != phase total ${phase_cost:.4f}")
    if PHASE_MARK_START in lines and PHASE_MARK_END in lines:
        i = lines.index(PHASE_MARK_START)
        j = lines.index(PHASE_MARK_END)
        lines[i:j + 1] = block
    else:
        idx = next((i for i, line in enumerate(lines)
                    if line.strip().startswith("| Sana |")), None)
        extra = block + ["", "## Kunlar bo'yicha", ""]
        if idx is None:
            lines.extend([""] + extra)
        else:
            lines[idx:idx] = extra
    COSTS.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    print(f"ai-log/COSTS.md phase block updated: {len(PHASE_SPANS)} phase(s), total ${phase_cost:.4f}")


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
    parser.add_argument("--phase", help="override the phase label of the newest day's row, e.g. 1")
    parser.add_argument("--hours", type=float, help="override the time in hours for the newest day's row (what the developer says)")
    parser.add_argument("--phase-hours", type=float, help="override the time in hours for the last (open) phase (what the developer says)")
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
            phase = day_phase_label(by_date[day]) or phase_from_todos()
        override = args.hours if (args.hours and day == newest) else None
        new_rows[day] = build_row(day, by_date[day], sessions, phase, override)
        print(f"{day}: {len(by_date[day])} request(s) -> {new_rows[day]}")
    write_costs(new_rows)
    write_phase_block(requests, args.phase_hours)


if __name__ == "__main__":
    main()

