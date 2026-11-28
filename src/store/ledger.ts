import Taro from '@tarojs/taro';
import { create } from 'zustand';
import { callFunction } from '@/services/cloud';
import { seedLedgers, seedRecords } from '@/data/seed';
import type {
  AuthSnapshot,
  CloudDataPayload,
  CloudSyncMode,
  GiftRecord,
  Ledger,
  NewGiftRecord,
  NewLedger,
  PersistedLedgerData,
  User
} from '@/types/ledger';

const STORAGE_KEY = 'you-lai-you-wang-data-v1';
const AUTH_KEY = 'you-lai-you-wang-auth-v1';

interface LedgerState extends PersistedLedgerData {
  loaded: boolean;
  // 登录与同步
  user: User | null;
  mode: CloudSyncMode;
  syncing: boolean;
  lastSyncAt: string | null;
  loginError: string | null;

  loadData: () => Promise<void>;
  setActiveLedger: (id: string) => void;
  setAnnualRate: (rate: number) => void;
  addLedger: (input: NewLedger) => string;
  addRecord: (input: NewGiftRecord) => void;
  clearData: () => void;
  resetDemo: () => void;

  login: () => Promise<void>;
  logout: () => void;
  pullCloud: () => Promise<void>;
  pushCloud: () => Promise<void>;
}

const createId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// 仅本机缓存：无论云端还是本地模式，都会缓存一份到本地，保证离线可读
const persistLocal = (data: PersistedLedgerData): void => {
  try {
    Taro.setStorageSync(STORAGE_KEY, data);
  } catch (error) {
    console.error('[LedgerStore] 保存本地缓存失败', error);
  }
};

const readAuth = (): AuthSnapshot => {
  try {
    const saved = Taro.getStorageSync(AUTH_KEY) as AuthSnapshot | '';
    if (saved && (saved.mode === 'local' || saved.mode === 'cloud')) {
      return {
        user: saved.user || null,
        mode: saved.mode,
        lastSyncAt: saved.lastSyncAt || null
      };
    }
  } catch (error) {
    console.error('[LedgerStore] 读取登录态失败', error);
  }
  return { user: null, mode: 'local', lastSyncAt: null };
};

const persistAuth = (snapshot: AuthSnapshot): void => {
  try {
    Taro.setStorageSync(AUTH_KEY, snapshot);
  } catch (error) {
    console.error('[LedgerStore] 保存登录态失败', error);
  }
};

const cloneSeed = (): PersistedLedgerData => ({
  ledgers: seedLedgers.map((ledger) => ({ ...ledger })),
  records: seedRecords.map((record) => ({ ...record })),
  activeLedgerId: 'all',
  annualRate: 2.5
});

const initialAuth = readAuth();

// 云端写入的简单防抖合并：连续编辑只推一次，避免全量覆盖的竞态
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let pendingPush = false;

const scheduleCloudPush = (): void => {
  pendingPush = true;
  const state = useLedgerStore.getState();
  if (state.mode !== 'cloud' || !state.user || state.syncing) return;
  if (pushTimer) return;
  pushTimer = setTimeout(async () => {
    pushTimer = null;
    while (pendingPush) {
      pendingPush = false;
      await useLedgerStore.getState().pushCloud();
    }
  }, 400);
};

export const useLedgerStore = create<LedgerState>((set, get) => ({
  ledgers: [],
  records: [],
  activeLedgerId: 'all',
  annualRate: 2.5,
  loaded: false,
  user: initialAuth.user,
  mode: initialAuth.mode,
  syncing: false,
  lastSyncAt: initialAuth.lastSyncAt,
  loginError: null,

  loadData: async () => {
    const { loaded, mode, user } = get();
    if (!loaded) {
      if (mode === 'cloud' && user) {
        await get().pullCloud();
      } else {
        // 仅本机模式：读本地缓存；正式版无数据时保持空，不自动写入示例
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
      }
      return;
    }
    // 已加载且为云端模式：每次进入页面轻量刷新一次（若有待推送则先不覆盖）
    if (mode === 'cloud' && user && !pendingPush) {
      await get().pullCloud();
    }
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
    scheduleCloudPush();
    console.info('[LedgerStore] 已创建礼簿', { id, name: ledger.name });
    return id;
  },

  addRecord: (input) => {
    const record: GiftRecord = { ...input, id: createId('record'), createdAt: new Date().toISOString() };
    const records = [...get().records, record];
    set({ records });
    const { ledgers, activeLedgerId, annualRate } = get();
    persistLocal({ ledgers, records, activeLedgerId, annualRate });
    scheduleCloudPush();
    console.info('[LedgerStore] 已保存往来记录', { id: record.id, direction: record.direction });
  },

  clearData: () => {
    set({ ledgers: [], records: [], activeLedgerId: 'all', loaded: true });
    persistLocal({ ledgers: [], records: [], activeLedgerId: 'all', annualRate: get().annualRate });
    scheduleCloudPush();
  },

  // 仅手动载入示例数据（开发体验用），启动时不再自动调用，保证正式版默认空
  resetDemo: () => {
    const initial = cloneSeed();
    set({ ...initial, loaded: true });
    persistLocal(initial);
    scheduleCloudPush();
  },

  login: async () => {
    try {
      set({ loginError: null });
      let code = '';
      try {
        const loginResult = await Taro.login();
        code = loginResult.code || '';
      } catch {
        // H5 环境下 Taro.login 不可用，忽略 code，走 mock
      }
      const loginData = await callFunction<{ openid: string }>('login', { code });
      const openid = loginData?.openid;
      if (!openid) throw new Error('未能获取登录身份');

      const localLedgers = get().ledgers;
      const localRecords = get().records;
      const hasLocal = localLedgers.length > 0 || localRecords.length > 0;

      set({ user: { openid }, mode: 'cloud', loaded: false, loginError: null });
      persistAuth({ user: { openid }, mode: 'cloud', lastSyncAt: get().lastSyncAt });

      const remote = await callFunction<CloudDataPayload>('getData');
      let ledgers = (remote && remote.ledgers) || [];
      let records = (remote && remote.records) || [];

      // 云端为空但本机有数据：询问是否把本机数据同步上去
      if (ledgers.length === 0 && hasLocal) {
        const result = await Taro.showModal({
          title: '云端暂无数据',
          content: '检测到本机已有礼簿和记录，是否同步到云端？同步后可在其他设备登录查看。',
          confirmText: '同步到云端',
          cancelText: '暂不',
          confirmColor: '#0051c3'
        });
        if (result.confirm) {
          ledgers = localLedgers;
          records = localRecords;
          await callFunction('saveData', { ledgers, records });
        }
      }

      set({
        ledgers,
        records,
        loaded: true,
        lastSyncAt: new Date().toISOString()
      });
      persistLocal({ ledgers, records, activeLedgerId: get().activeLedgerId, annualRate: get().annualRate });
      persistAuth({ user: { openid }, mode: 'cloud', lastSyncAt: new Date().toISOString() });
      Taro.showToast({ title: '登录成功', icon: 'success' });
    } catch (error) {
      const message = error instanceof Error ? error.message : '登录失败，请重试';
      set({ loginError: message, user: null, mode: 'local', loaded: true });
      persistAuth({ user: null, mode: 'local', lastSyncAt: null });
      Taro.showToast({ title: message, icon: 'none' });
    }
  },

  logout: () => {
    set({ user: null, mode: 'local', loaded: false, lastSyncAt: null });
    persistAuth({ user: null, mode: 'local', lastSyncAt: null });
    // 切回本机模式后重新读取本地缓存
    get().loadData();
    Taro.showToast({ title: '已退出登录', icon: 'success' });
  },

  pullCloud: async () => {
    const { user, mode } = get();
    if (mode !== 'cloud' || !user) return;
    try {
      set({ syncing: true });
      const remote = await callFunction<CloudDataPayload>('getData');
      set({
        ledgers: (remote && remote.ledgers) || [],
        records: (remote && remote.records) || [],
        loaded: true,
        lastSyncAt: new Date().toISOString()
      });
      const { activeLedgerId, annualRate } = get();
      persistLocal({
        ledgers: (remote && remote.ledgers) || [],
        records: (remote && remote.records) || [],
        activeLedgerId,
        annualRate
      });
      persistAuth({ user: get().user, mode: 'cloud', lastSyncAt: new Date().toISOString() });
    } catch (error) {
      console.error('[LedgerStore] 拉取云端数据失败', error);
      Taro.showToast({ title: '同步失败，请检查网络', icon: 'none' });
      set({ loaded: true });
    } finally {
      set({ syncing: false });
    }
  },

  pushCloud: async () => {
    const { user, mode, ledgers, records } = get();
    if (mode !== 'cloud' || !user) return;
    try {
      set({ syncing: true });
      await callFunction('saveData', { ledgers, records });
      set({ lastSyncAt: new Date().toISOString(), syncing: false });
      persistAuth({ user: get().user, mode: 'cloud', lastSyncAt: new Date().toISOString() });
    } catch (error) {
      console.error('[LedgerStore] 推送云端数据失败', error);
      set({ syncing: false });
      Taro.showToast({ title: '保存到云端失败', icon: 'none' });
    }
  }
}));
