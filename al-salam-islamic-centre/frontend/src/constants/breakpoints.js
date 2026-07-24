/** iPhone SE (2nd/3rd gen) = 375×667; legacy SE = 320×568 */
export const MOBILE_MAX_WIDTH = 767;
export const DESKTOP_MIN_WIDTH = 768;
/** ~13–14″ laptops / small Apple displays */
export const LAPTOP_MAX_WIDTH = 1279;
/** ~15–16″ class displays */
export const DESKTOP_MAX_WIDTH = 1535;
export const WIDE_MIN_WIDTH = 1536;

export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_MAX_WIDTH}px)`;
export const DESKTOP_MEDIA_QUERY = `(min-width: ${DESKTOP_MIN_WIDTH}px)`;
export const IPHONE_SE_WIDTH = 375;

/** @typedef {'mobile' | 'laptop' | 'desktop' | 'wide'} ViewportTier */

/** @param {number} width */
export function getViewportTier(width) {
  if (width <= MOBILE_MAX_WIDTH) return "mobile";
  if (width <= LAPTOP_MAX_WIDTH) return "laptop";
  if (width <= DESKTOP_MAX_WIDTH) return "desktop";
  return "wide";
}
