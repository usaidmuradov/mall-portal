import { describe, expect, it } from "vitest";

import { translitCyrillic } from "@/lib/translit";

describe("translitCyrillic", () => {
  it("transliterates Uzbek Cyrillic words", () => {
    expect(translitCyrillic("Кроссовка")).toBe("krossovka");
    expect(translitCyrillic("Нур Мода")).toBe("nur moda");
    expect(translitCyrillic("Ўзбек")).toBe("o'zbek");
    expect(translitCyrillic("Ғалаба")).toBe("g'alaba");
    expect(translitCyrillic("Қиш")).toBe("qish");
  });

  it("keeps Uzbek-specific letters apart", () => {
    expect(translitCyrillic("ҳ")).toBe("h");
    expect(translitCyrillic("х")).toBe("x");
    expect(translitCyrillic("ў")).toBe("o'");
    expect(translitCyrillic("ц")).toBe("ts");
  });

  it("lower-cases Latin text and keeps digits", () => {
    expect(translitCyrillic("Krossovka 2026")).toBe("krossovka 2026");
  });
});
