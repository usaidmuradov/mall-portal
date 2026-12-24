# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Cline (VS Code + OpenRouter): `python3 scripts/log_cost.py --phase N` — Cline sessiya JSON laridan avtomatik yozadi (qo'lda ko'chirilmaydi).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-18 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 1-2 | 2.2 | 2,999,641 / 108,070 | $0.6730 | auto: scripts/log_cost.py · sessions: 1797552191979_bgns1 ($0.1711), 1797561663223_mvpqz ($0.1957), 1797605745883_0rre1 ($0.3063) · cacheReads: 28,941,312 |
| 2026-12-19 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 3 | 1.0 | 866,696 / 43,315 | $0.2089 | manual split: Faza 3 qismi 04:16–05:16 (Faza 4 chegarasi 07:21:25 gacha) · cacheReads: 27,204,864 |
| 2026-12-19 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.4 | 1,743,134 / 115,514 | $0.3754 | manual split: Faza 4 qismi 07:21:25 dan (Phase 4 xabari) · cacheReads: 44,486,912 |
| 2026-12-21 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.4 | 776,400 / 91,177 | $0.3494 | auto: scripts/log_cost.py · sessions: 1797605745883_0rre1 ($0.3039), 1797833001923_lbc9j ($0.0454) · cacheReads: 35,126,912 |
| 2026-12-22 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 3.5 | 5,875,664 / 260,961 | $0.8189 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.8189) · cacheReads: 94,491,264 |
| 2026-12-23 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.5 | 2,242,824 / 182,271 | $0.8659 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.8659) · cacheReads: 110,345,472 |
| 2026-12-24 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 0.6 | 1,020,785 / 37,432 | $0.1392 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.1392) · cacheReads: 8,817,152 |

**Jami:** 14.6 soat · 16,363,884 token · $3.4307
