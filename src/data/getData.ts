import Taro from '@tarojs/taro';
import { seedLedgers, seedRecords } from '@/data/seed';
import type { GiftRecord, Ledger } from '@/types/ledger';

// H5 预览环境下模拟云端数据库：首次返回示例数据，之后按本地 mock 存储读取
const MOCK_CLOUD_KEY = 'mock-cloud-ledger-data';

export default function getData(): { ledgers: Ledger[]; records: GiftRecord[] } {
  try {
    const saved = Taro.getStorageSync(MOCK_CLOUD_KEY);
    if (saved && Array.isArray(saved.ledgers) && Array.isArray(saved.records)) {
      return {
        ledgers: saved.ledgers.map((item: Ledger) => ({ ...item })),
        records: saved.records.map((item: GiftRecord) => ({ ...item }))
      };
    }
  } catch {
    // ignore
  }
  return {
    ledgers: seedLedgers.map((item) => ({ ...item })),
    records: seedRecords.map((item) => ({ ...item }))
  };
}
