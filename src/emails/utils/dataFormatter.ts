export function formatDate(date: string) {
  const parsed = typeof date === "string" ? new Date(date) : date;

  const datePart = new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);

  const timePart = new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parsed);

  return `${datePart} às ${timePart} (WAT)`;
}

export function formatDateRange(start: string, end: string) {
  return `de ${formatDate(start)} a ${formatDate(end)}`;
}