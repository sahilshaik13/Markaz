import React from "react";
import { Globe, ChevronDown } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function LanguageSwitcher({ variant = "pill" }) {
  const { lang, toggleLang } = useApp();
  const label = lang === "en" ? "العربية" : "English";

  if (variant === "plain") {
    return (
      <button
        onClick={toggleLang}
        data-testid="lang-switch-plain"
        className="flex items-center gap-1.5 text-sm text-brand-dark hover:text-brand-green-deep transition-colors duration-200 font-medium"
      >
        <Globe size={16} strokeWidth={1.6} />
        <span className={lang === "en" ? "font-arabic" : ""}>{label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggleLang}
      data-testid="lang-switch"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-brand-form-border bg-white hover:bg-brand-pink/40 transition-colors duration-200 text-brand-dark text-sm font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
    >
      <Globe size={16} strokeWidth={1.6} />
      <span className={lang === "en" ? "font-arabic" : ""}>{label}</span>
      <ChevronDown size={14} strokeWidth={1.8} />
    </button>
  );
}
