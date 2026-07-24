import React from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

/**
 * Renders exactly one branch — mobile OR desktop — never both.
 * Dual-mount caused sticky headers/nav to fight and hid desktop nav links.
 */
export default function Responsive({ mobile, desktop }) {
  const isMobile = useIsMobile();
  return <>{isMobile ? mobile : desktop}</>;
}
