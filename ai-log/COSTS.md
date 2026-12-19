# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Cline (VS Code + OpenRouter): `python3 scripts/log_cost.py --phase N` — Cline sessiya JSON laridan avtomatik yozadi (qo'lda ko'chirilmaydi).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-18 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 1-2 | 3.5 | 2,999,641 / 108,070 | $0.6730 | auto: scripts/log_cost.py · sessions: 1797552191979_bgns1 ($0.1711), 1797561663223_mvpqz ($0.1957), 1797605745883_0rre1 ($0.3063) · cacheReads: 28,941,312 |
| 2026-12-19 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 3 | 1.0 | 858,754 / 41,281 | $0.1921 | auto: scripts/log_cost.py · sessions: 1797605745883_0rre1 ($0.1921) · cacheReads: 23,372,032 |

**Jami:** 4.5 soat · 4,007,746 token · $0.8651
