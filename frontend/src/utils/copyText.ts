/**
 * Kopiuje tekst. Strona działa też po zwykłym http, a tam przeglądarka nie daje
 * navigator.clipboard, więc zostaje starszy sposób przez zaznaczenie pola.
 */
export const copyText = async (text: string): Promise<boolean> => {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
};
