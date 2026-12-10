/* Shared vocabulary for the per-post interactive figures. Everything here is
   presentational: no routing, no data loading, so a post can drop a figure in
   anywhere the article renders. Each module under `kit/` holds one kind of
   figure; import from this barrel so a post never needs the file layout. */

export { Callout, type CalloutKind } from "./kit/callout";
export { Bars, Sparkline, WindowDots } from "./kit/figures";
export { Chip, Stat } from "./kit/inline_bits";
export { Panel } from "./kit/panel";
export { Range } from "./kit/range";
export { Switch } from "./kit/switch";
export { TableWrap } from "./kit/table";
export { Tabs } from "./kit/tabs";
