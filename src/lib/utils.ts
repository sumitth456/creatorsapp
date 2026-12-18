export function formatCurrency(amountInPaise: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amountInPaise / 100);
}

export function minutesToTime(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function isValidTimeRange(startMinute: number, endMinute: number) {
  return Number.isInteger(startMinute)
    && Number.isInteger(endMinute)
    && startMinute >= 0
    && endMinute <= 1440
    && startMinute < endMinute;
}
