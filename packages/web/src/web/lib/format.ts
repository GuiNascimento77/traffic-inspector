export const number = (n: number | null, digits = 0) =>
  n === null ? "—" : n.toLocaleString("pt-BR", { maximumFractionDigits: digits });
export const money = (n: number | null, currency = "BRL") =>
  n === null
    ? "—"
    : n.toLocaleString("pt-BR", { style: "currency", currency, maximumFractionDigits: 2 });
export const date = (s: string) =>
  new Date(s.slice(0, 10) + "T12:00:00").toLocaleDateString("pt-BR");
export const period = (start: string, end: string) => `${date(start)} — ${date(end)}`;
export function download(text: string, name: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
