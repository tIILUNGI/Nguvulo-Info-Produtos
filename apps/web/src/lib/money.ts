export function formatKzMinor(minor: number): string {
  const safe = Number.isFinite(minor) ? Math.round(minor) : 0;
  const negative = safe < 0;
  const absolute = Math.abs(safe);
  const major = Math.floor(absolute / 100);
  const cents = absolute % 100;
  const grouped = String(major).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const amount = cents === 0 ? grouped : `${grouped},${String(cents).padStart(2, "0")}`;
  return `${negative ? "-" : ""}Kz ${amount}`;
}
