/**
 * The page side of the audit: what the scanner reads and the switches the
 * driver flips between captures. Every function here is injected with
 * `Function.prototype.toString`, so each one is self-contained.
 */
export { finishAnimations } from "./animations";
export { setHover } from "./hover";
export { restorePinned, unpinSticky } from "./pinning";
export { scanPage } from "./scan-page";
export type { Rect, Scan, ScanPseudo, ScanRun } from "./scan-types";
export { setTextHidden, setTextMask } from "./text-mask";
