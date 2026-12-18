# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Cline (VS Code + OpenRouter): `python3 scripts/log_cost.py --phase N` — Cline sessiya JSON laridan avtomatik yozadi (qo'lda ko'chirilmaydi).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-18 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 1 | 2.3 | 352,131 / 45,604 | $0.1529 | auto: scripts/log_cost.py · sessions: 1797552191979_bgns1 · cacheReads: 5,475,328 |

**Jami:** 2.3 soat · 397,735 token · $0.1529
