import { useState, useEffect } from "react";
import { MOBILE_MEDIA_QUERY } from "@/constants/breakpoints";

const DEBOUNCE_MS = 120;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    let timer = null;

    const apply = () => setIsMobile(mq.matches);

    // Immediate correct value on mount (no debounce).
    apply();

    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(apply, DEBOUNCE_MS);
    };

    mq.addEventListener("change", onChange);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  return isMobile;
}
