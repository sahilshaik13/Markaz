import React from "react";
import { useApp } from "@/context/AppContext";

const LOGO_SRC = "/assets/brand/site/logo.svg";

const HEIGHTS = {
  xs: "h-[46px] max-w-[198px]",
  sm: "h-[53px] max-w-[231px]",
  md: "h-[66px] max-w-[297px]",
  lg: "h-[79px] max-w-[363px]",
};

export default function Logo({ size = "md", constrained = false, className = "" }) {
  const { t } = useApp();
  const sizeClass = constrained
    ? "h-full max-h-full max-w-full w-auto"
    : (HEIGHTS[size] ?? HEIGHTS.md);

  return (
    <img
      src={LOGO_SRC}
      alt={t("brandShort")}
      data-testid="brand-logo"
      className={`min-w-0 object-contain object-left ${sizeClass} ${className}`}
      decoding="async"
    />
  );
}
