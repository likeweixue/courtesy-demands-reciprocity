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

// 云开发相关类型
export interface User {
  openid: string;
  nickname?: string;
  avatar?: string;
}

/** 数据存储模式：local=仅本机，cloud=云端同步 */
export type CloudSyncMode = 'local' | 'cloud';

export interface CloudDataPayload {
  ledgers: Ledger[];
  records: GiftRecord[];
}

export interface AuthSnapshot {
  user: User | null;
  mode: CloudSyncMode;
  lastSyncAt: string | null;
}
