import type { ReactNode } from "react";

/**
 * The small glass pill that labels a section, with a brand dot before the
 * text - lifted from lucirift.com, where it is what gives each section a
 * title without spending a second heading level on it.
 *
 * It is decoration around a label, not a heading: the real heading follows
 * it, so this renders a plain `span` and never competes in the document
 * outline. The dot is a `::before` in global.style.tsx rather than an element,
 * so it stays out of the accessibility tree.
 */
const Eyebrow = ({ children }: { children: ReactNode }) => (
  <span className="lr-eyebrow">{children}</span>
);

export default Eyebrow;
