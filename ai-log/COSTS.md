# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Cline (VS Code + OpenRouter): `python scripts/log_cost.py` — Cline sessiya JSON laridan ikki ko'rinishni ham avtomatik yozadi (qo'lda ko'chirilmaydi):
> «Fazalar bo'yicha» (faza → vaqt/token/narx; chegaralar — `scripts/log_cost.py` dagi `PHASE_SPANS`) va kunlik jadval (xom audit izi).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi. Ikkala jadvalning jami bir xil bo'lishi shart — skript buni o'zi tekshiradi.

<!-- phases:start -->
## Fazalar bo'yicha

> `scripts/log_cost.py` hisoblaydi: `ts` bo'yicha takrorlarsiz so'rovlar (kunlik jadval bilan bir xil manba) faza chegaralari bo'yicha yig'iladi; vaqt — jurnal usuli (ketma-ket yozuvlar orasidagi ≤60 daqiqalik oraliqlar). Yig'indi kunlik jadvalning `**Jami:**` qatoriga teng bo'lishi kerak.

| Faza | Davr | Vaqt (soat) | Tokenlar (in / out) | Cache (o'qish) | Narx ($) | Izoh |
|---|---|---:|---:|---:|---:|---|
| 1-2 Brainstorm + Research | – 12-19 00:00 | 2.2 | 2,999,641 / 108,070 | 28,941,312 | $0.6730 |  |
| 3 Planning | 12-19 00:00–07:21 | 1.0 | 866,696 / 43,315 | 27,204,864 | $0.2089 |  |
| 4 Build (Stage 1-6) | 12-19 07:21 → 12-26 16:46 | 20.1 | 19,941,009 / 1,103,472 | 542,633,600 | $4.3691 |  |
| 5 Ship | 12-26 16:46 → hozir | 5.9 | 2,279,334 / 121,604 | 57,605,475 | $0.6342 | ochiq — davom etmoqda |
| **Jami** | | 29.2 | 26,086,680 / 1,376,461 | 656,385,251 | $5.8852 | |
<!-- phases:end -->

## Kunlar bo'yicha

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-18 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 1-2 | 2.2 | 2,999,641 / 108,070 | $0.6730 | auto: scripts/log_cost.py · sessions: 1797552191979_bgns1 ($0.1711), 1797561663223_mvpqz ($0.1957), 1797605745883_0rre1 ($0.3063) · cacheReads: 28,941,312 |
| 2026-12-19 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 3 | 1.0 | 866,696 / 43,315 | $0.2089 | manual split: Faza 3 qismi 04:16–05:16 (Faza 4 chegarasi 07:21:25 gacha) · cacheReads: 27,204,864 |
| 2026-12-19 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.4 | 1,743,134 / 115,514 | $0.3754 | manual split: Faza 4 qismi 07:21:25 dan (Phase 4 xabari) · cacheReads: 44,486,912 |
| 2026-12-21 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.4 | 776,400 / 91,177 | $0.3494 | auto: scripts/log_cost.py · sessions: 1797605745883_0rre1 ($0.3039), 1797833001923_lbc9j ($0.0454) · cacheReads: 35,126,912 |
| 2026-12-22 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 3.5 | 5,875,664 / 260,961 | $0.8189 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.8189) · cacheReads: 94,491,264 |
| 2026-12-23 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.5 | 2,242,824 / 182,271 | $0.8659 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.8659) · cacheReads: 110,345,472 |
| 2026-12-24 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 3.1 | 1,235,958 / 124,146 | $0.4183 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.4183) · cacheReads: 48,669,696 |
| 2026-12-25 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4 | 2.4 | 2,581,206 / 104,991 | $0.4335 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.4335) · cacheReads: 62,396,672 |
| 2026-12-26 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 4-5 | 7.1 | 7,258,947 / 306,011 | $1.5902 | auto: scripts/log_cost.py · sessions: 1797833001923_lbc9j ($0.2340), 1798253026386_4v4gg ($1.3562) · cacheReads: 188,878,208 |
| 2026-12-27 | Cline (VS Code) · OpenRouter · deepseek/deepseek-v4.1-flash-1214 | 5 | 2.6 | 506,210 / 40,005 | $0.1517 | auto: scripts/log_cost.py · sessions: 1798337849039_bcmg7 ($0.1517) · cacheReads: 15,843,939 |

**Jami:** 29.2 soat · 27,463,141 token · $5.8852
