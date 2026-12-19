/**
 * Cyrillic → Latin transliteration for search (Uzbek Cyrillic + common Russian letters).
 * Goal: «Кроссовка» and «krossovka» normalize to the same query.
 * Note: the result is always lower-case.
 */
const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  ғ: "g'",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "j",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  қ: "q",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ў: "o'",
  ф: "f",
  х: "x",
  ҳ: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sh",
  ъ: "",
  ь: "",
  ы: "y",
  э: "e",
  ю: "yu",
  я: "ya",
};

export function translitCyrillic(input: string): string {
  let out = "";
  for (const char of input.toLowerCase()) {
    out += CYRILLIC_TO_LATIN[char] ?? char;
  }
  return out;
}
