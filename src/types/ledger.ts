export type GiftDirection = 'received' | 'given';

export interface Ledger {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
}

export interface GiftRecord {
  id: string;
  ledgerId: string;
  person: string;
  relation: string;
  direction: GiftDirection;
  amount: number;
  date: string;
  event: string;
  note: string;
  createdAt: string;
}

export interface PersistedLedgerData {
  ledgers: Ledger[];
  records: GiftRecord[];
  activeLedgerId: string;
  annualRate: number;
}

export type NewLedger = Pick<Ledger, 'name' | 'description' | 'color'>;
export type NewGiftRecord = Omit<GiftRecord, 'id' | 'createdAt'>;
