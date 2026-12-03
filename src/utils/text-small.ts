export function truncateText(text?: string): string | null {

  if (text == undefined) {
    return null;
  }

  return text.length > 8 ? text?.slice(0, 12) + "..." : text;
}
