export function makePrompt(template: string, original: string, rewrite: string) {
  return template.replace(/\[paste (original|rewrite)\]/g, (_, side) =>
    side === "original" ? original : rewrite,
  );
}
