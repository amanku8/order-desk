const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function parseDate(value) {
  return new Date(value.includes("T") ? value : value.replace(" ", "T"));
}

export function formatCurrency(amount) {
  return inrFormatter.format(amount);
}

export function formatDateTime(value) {
  const date = parseDate(value);
  return {
    date: dateFormatter.format(date),
    time: timeFormatter.format(date),
  };
}
