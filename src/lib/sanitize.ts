export function sanitizePlainText(input: string, maxLength: number): string {
  const cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return cleaned.slice(0, maxLength);
}

export function sanitizeSingleLine(input: string, maxLength: number): string {
  return sanitizePlainText(input, maxLength).replace(/\s+/g, " ").trim();
}
