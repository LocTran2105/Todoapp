// Hạn hoàn thành chỉ tính theo ngày, lưu dạng 00:00 UTC của ngày đó.
const DAY = 24 * 60 * 60 * 1000;

export const DUE_SOON_DAYS = 3;

// "Hôm nay" theo múi giờ của người dùng, không phụ thuộc múi giờ máy chủ.
export function today(now = new Date()) {
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return new Date(`${ymd}T00:00:00.000Z`);
}

export const addDays = (date, days) => new Date(date.getTime() + days * DAY);

// Chỉ nhận đúng định dạng YYYY-MM-DD và ngày có thật (loại 2026-02-31).
export function parseDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(value)) return null;
  return date;
}
