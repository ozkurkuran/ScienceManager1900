import { SoundButton } from "../features/returning/SoundControls";
import { LANGUAGE_META, LANGUAGES, isLang, useI18n, type Lang } from "../i18n";

/**
 * Compact language picker: shows the short code (TR, EN, DE…) and opens the
 * platform's native list of language names, so it works with touch, mouse,
 * keyboard and screen readers alike. The quick mute sits beside it in every header.
 */
export function LangSelect({ onChange }: { onChange: (lang: Lang) => void }) {
  const { t, lang } = useI18n();
  return (
    <span className="lang-sound">
    <SoundButton />
    <span className="lang-btn lang-select">
      <span aria-hidden>{LANGUAGE_META[lang].short}</span>
      <span className="lang-caret" aria-hidden>
        ▾
      </span>
      <select
        aria-label={t("settings.language")}
        value={lang}
        onChange={(e) => {
          if (isLang(e.target.value)) onChange(e.target.value);
        }}
      >
        {LANGUAGES.map((code) => (
          <option key={code} value={code} lang={code}>
            {LANGUAGE_META[code].label}
          </option>
        ))}
      </select>
    </span>
    </span>
  );
}
