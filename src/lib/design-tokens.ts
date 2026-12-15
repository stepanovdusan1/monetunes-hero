/** Reads design tokens from CSS, so anything drawn on a canvas matches the stylesheet. */
export function createTokenReader(element: Element): (name: string) => string {
  const styles = getComputedStyle(element);
  return (name) => styles.getPropertyValue(name).trim();
}
