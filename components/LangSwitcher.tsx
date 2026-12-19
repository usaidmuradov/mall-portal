import { LANGUAGES, type Lang } from "@/lib/i18n";
import { setLangAction } from "@/lib/i18n/actions";

const LABELS: Record<Lang, string> = { uz: "O'z", ru: "RU" };

/**
 * Two submit buttons in one form — no client JavaScript needed.
 * The clicked button's `value` becomes `lang` in the Server Action (FormData).
 */
export default function LangSwitcher({ lang }: { lang: Lang }) {
  return (
    <form action={setLangAction} className="flex items-center gap-1">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="submit"
          name="lang"
          value={code}
          aria-current={code === lang ? "true" : undefined}
          className={
            code === lang
              ? "rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-white"
              : "rounded-full px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
          }
        >
          {LABELS[code]}
        </button>
      ))}
    </form>
  );
}
