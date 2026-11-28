import type { GiftRecord } from '@/types/ledger';

export const formatMoney = (value: number, withSymbol = true): string => {
  const safeValue = Number.isFinite(value) ? value : 0;
  const fixed = safeValue.toFixed(2);
  const trimmed = fixed.endsWith('.00') ? fixed.slice(0, -3) : fixed;
  const formatted = trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return withSymbol ? `¥${formatted}` : formatted;
};

export const todayString = (): string => {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

export const yearsAgoString = (years: number): string => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export const formatDate = (date: string): string => {
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${year}年${Number(month)}月${Number(day)}日`;
};

export const formatShortDate = (date: string): string => date.replace(/-/g, '.');

export const monthTitle = (monthKey: string): string => {
  const [year, month] = monthKey.split('-');
  return `${year}年${Number(month)}月`;
};

export const sortRecordsByDate = (records: GiftRecord[]): GiftRecord[] =>
  [...records].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

export const sumRecords = (records: GiftRecord[], direction: 'received' | 'given'): number =>
  records.filter((record) => record.direction === direction).reduce((sum, record) => sum + record.amount, 0);
