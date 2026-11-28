import Taro from '@tarojs/taro';
import { create } from 'zustand';
import { seedLedgers, seedRecords } from '@/data/seed';
import type {
  GiftRecord,
  Ledger,
  NewGiftRecord,
  NewLedger,
  PersistedLedgerData
} from '@/types/ledger';

const STORAGE_KEY = 'you-lai-you-wang-data-v1';

interface LedgerState extends PersistedLedgerData {
  loaded: boolean;

  loadData: () => Promise<void>;
  setActiveLedger: (id: string) => void;
  setAnnualRate: (rate: number) => void;
  addLedger: (input: NewLedger) => string;
  addRecord: (input: NewGiftRecord) => void;
  clearData: () => void;
  resetDemo: () => void;
}

const createId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// 数据仅保存在本机本地存储
const persistLocal = (data: PersistedLedgerData): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, data);
  } catch (error) {
    console.error('[LedgerStore] 保存本地数据失败', error);
  }
};

const cloneSeed = (): PersistedLedgerData => ({
  ledgers: seedLedgers.map((ledger) => ({ ...ledger })),
  records: seedRecords.map((record) => ({ ...record })),
  activeLedgerId: 'all',
  annualRate: 2.5
});

export const useLedgerStore = create<LedgerState>((set, get) => ({
  ledgers: [],
  records: [],
  activeLedgerId: 'all',
  annualRate: 2.5,
  loaded: false,

  loadData: async () => {
    if (get().loaded) return;
    try {
      const saved = Taro.getStorageSync(STORAGE_KEY) as PersistedLedgerData | '';
      if (saved && Array.isArray(saved.ledgers) && Array.isArray(saved.records)) {
        set({
          ledgers: saved.ledgers,
          records: saved.records,
          activeLedgerId: saved.activeLedgerId || 'all',
          annualRate: typeof saved.annualRate === 'number' ? saved.annualRate : 2.5,
          loaded: true
        });
        return;
      }
    } catch (error) {
      console.error('[LedgerStore] 读取本地数据失败', error);
    }
    set({ loaded: true });
  },

  setActiveLedger: (id) => {
    set({ activeLedgerId: id });
    const { ledgers, records, annualRate } = get();
    persistLocal({ ledgers, records, activeLedgerId: id, annualRate });
  },

  setAnnualRate: (rate) => {
    const annualRate = Math.min(15, Math.max(0, Math.round(rate * 10) / 10));
    set({ annualRate });
    const { ledgers, records, activeLedgerId } = get();
    persistLocal({ ledgers, records, activeLedgerId, annualRate });
  },

  addLedger: (input) => {
    const id = createId('ledger');
    const ledger: Ledger = { ...input, id, createdAt: new Date().toISOString() };
    const ledgers = [...get().ledgers, ledger];
    set({ ledgers, activeLedgerId: id });
    const { records, annualRate } = get();
    persistLocal({ ledgers, records, activeLedgerId: id, annualRate });
    console.info('[LedgerStore] 已创建礼簿', { id, name: ledger.name });
    return id;
  },

  addRecord: (input) => {
    const record: GiftRecord = { ...input, id: createId('record'), createdAt: new Date().toISOString() };
    const records = [...get().records, record];
    set({ records });
    const { ledgers, activeLedgerId, annualRate } = get();
    persistLocal({ ledgers, records, activeLedgerId, annualRate });
    console.info('[LedgerStore] 已保存往来记录', { id: record.id, direction: record.direction });
  },

  clearData: () => {
    set({ ledgers: [], records: [], activeLedgerId: 'all', loaded: true });
    persistLocal({ ledgers: [], records: [], activeLedgerId: 'all', annualRate: get().annualRate });
  },

  // 仅手动载入示例数据（开发体验用），启动时不再自动调用，保证正式版默认空
  resetDemo: () => {
    const initial = cloneSeed();
    set({ ...initial, loaded: true });
    persistLocal(initial);
  }
}));
