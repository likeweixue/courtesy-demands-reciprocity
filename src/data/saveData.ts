import Taro from '@tarojs/taro';
import type { GiftRecord, Ledger } from '@/types/ledger';

// H5 预览环境下模拟云端写入，数据落到本地 mock 存储
const MOCK_CLOUD_KEY = 'mock-cloud-ledger-data';

export default function saveData(data: {
  ledgers: Ledger[];
  records: GiftRecord[];
}): { success: boolean } {
  try {
    Taro.setStorageSync(MOCK_CLOUD_KEY, data);
  } catch {
    return { success: false };
  }
  return { success: true };
}
