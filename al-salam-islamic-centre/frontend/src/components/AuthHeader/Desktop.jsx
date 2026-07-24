import React from "react";
import Logo from "@/components/Logo";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function AuthHeaderDesktop({ showLang = true, rightSlot = null }) {
  return (
    <header
      data-testid="auth-header"
      className="w-full px-10 py-5 flex items-center justify-between bg-transparent z-20 relative"
    >
      <Logo size="md" />
      <div className="flex items-center gap-4">
        {showLang && <LanguageSwitcher />}
        {rightSlot}
      </div>
    </header>
  );
}
