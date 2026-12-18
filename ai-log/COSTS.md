# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Cline (VS Code + OpenRouter): `python3 scripts/log_cost.py --phase N` — Cline sessiya JSON laridan avtomatik yozadi (qo'lda ko'chirilmaydi).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-18 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 1-2 | 1.5 | 2,400,540 / 104,231 | $0.5662 | auto: scripts/log_cost.py · sessions: 1797552191979_bgns1 ($0.1711), 1797561663223_mvpqz ($0.1957), 1797605745883_0rre1 ($0.1994) · cacheReads: 25,561,600 |

**Jami:** 1.5 soat · 2,504,771 token · $0.5662
