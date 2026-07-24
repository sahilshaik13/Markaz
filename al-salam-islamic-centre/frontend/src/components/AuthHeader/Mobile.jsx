import React from "react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AuthHeaderMobile({ showLang = true, rightSlot = null }) {
  return (
    <header
      data-testid="auth-header"
      className="w-full px-4 py-3 flex items-center justify-between bg-transparent z-20 relative"
    >
      <Logo size="sm" />
      <div className="flex items-center gap-2 shrink-0">
        {showLang && <LanguageSwitcher />}
        {rightSlot}
      </div>
    </header>
  );
}
