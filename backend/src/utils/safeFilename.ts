/** Przepuszcza samą nazwę pliku - bez ścieżek typu "../" i plików ukrytych. */
export function isSafeFilename(filename: unknown): filename is string {
  return (
    typeof filename === "string" &&
    /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(filename)
  );
}
