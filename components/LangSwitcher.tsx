import { LANGUAGES, type Lang } from "@/lib/i18n";
import { setLangAction } from "@/lib/i18n/actions";

const LABELS: Record<Lang, string> = { uz: "O'z", ru: "RU" };

/**
 * Two submit buttons in one form — no client JavaScript needed.
 * The clicked button's `value` becomes `lang` in the Server Action (FormData).
 */
export default function LangSwitcher({ lang }: { lang: Lang }) {
  return (
    <form
      action={setLangAction}
      className="flex items-center gap-0.5 rounded-full border border-ink/15 p-0.5"
    >
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="submit"
          name="lang"
          value={code}
          aria-current={code === lang ? "true" : undefined}
          className={
            code === lang
              ? "rounded-full bg-ink px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white"
              : "rounded-full px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-foreground"
          }
        >
          {LABELS[code]}
        </button>
      ))}
    </form>
  );
}
