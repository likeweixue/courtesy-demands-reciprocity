export interface InflationResult {
  years: number;
  currentValue: number;
  increase: number;
}

export const calculateCurrentValue = (amount: number, date: string, annualRate: number): InflationResult => {
  const start = new Date(`${date}T00:00:00`);
  const now = new Date();
  const elapsed = now.getTime() - start.getTime();
  const years = Number.isFinite(elapsed) && elapsed > 0 ? elapsed / (365.25 * 24 * 60 * 60 * 1000) : 0;
  const safeRate = Math.max(0, annualRate) / 100;
  const currentValue = amount * Math.pow(1 + safeRate, years);
  return {
    years,
    currentValue: Math.round(currentValue),
    increase: Math.max(0, Math.round(currentValue - amount))
  };
};
