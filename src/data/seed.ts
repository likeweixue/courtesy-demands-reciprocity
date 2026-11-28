import type { Ledger, GiftRecord } from '@/types/ledger';

export const seedLedgers: Ledger[] = [
  {
    id: 'ledger-general',
    name: '日常人情',
    description: '婚礼、乔迁、探望等日常往来',
    color: '#0051c3',
    createdAt: '2026-01-01T08:00:00.000Z'
  },
  {
    id: 'ledger-wedding',
    name: '我们的婚礼',
    description: '2025 年 10 月 · 婚礼礼簿',
    color: '#7c3aed',
    createdAt: '2025-10-02T08:00:00.000Z'
  },
  {
    id: 'ledger-baby',
    name: '宝宝满月',
    description: '记录亲友送来的祝福',
    color: '#047857',
    createdAt: '2026-05-01T08:00:00.000Z'
  }
];

export const seedRecords: GiftRecord[] = [
  {
    id: 'record-001', ledgerId: 'ledger-general', person: '王叔叔', relation: '长辈',
    direction: 'received', amount: 100, date: '2016-05-18', event: '乔迁之喜',
    note: '十年前暖房时收到的红包', createdAt: '2016-05-18T08:00:00.000Z'
  },
  {
    id: 'record-002', ledgerId: 'ledger-general', person: '王叔叔', relation: '长辈',
    direction: 'given', amount: 600, date: '2026-09-16', event: '七十大寿',
    note: '结合现在的情况添了一份心意', createdAt: '2026-09-16T08:00:00.000Z'
  },
  {
    id: 'record-003', ledgerId: 'ledger-general', person: '林晓', relation: '同学',
    direction: 'received', amount: 600, date: '2024-03-20', event: '新婚贺礼',
    note: '', createdAt: '2024-03-20T08:00:00.000Z'
  },
  {
    id: 'record-004', ledgerId: 'ledger-general', person: '林晓', relation: '同学',
    direction: 'given', amount: 800, date: '2025-11-08', event: '宝宝满月',
    note: '另带了一套婴儿礼盒', createdAt: '2025-11-08T08:00:00.000Z'
  },
  {
    id: 'record-005', ledgerId: 'ledger-wedding', person: '陈晨', relation: '同事',
    direction: 'received', amount: 500, date: '2025-10-02', event: '婚礼签到台',
    note: '', createdAt: '2025-10-02T08:00:00.000Z'
  },
  {
    id: 'record-006', ledgerId: 'ledger-general', person: '陈晨', relation: '同事',
    direction: 'given', amount: 500, date: '2026-04-26', event: '陈晨婚礼',
    note: '', createdAt: '2026-04-26T08:00:00.000Z'
  },
  {
    id: 'record-007', ledgerId: 'ledger-general', person: '周阿姨', relation: '邻居',
    direction: 'received', amount: 200, date: '2019-01-26', event: '春节拜访',
    note: '', createdAt: '2019-01-26T08:00:00.000Z'
  },
  {
    id: 'record-008', ledgerId: 'ledger-general', person: '周阿姨', relation: '邻居',
    direction: 'given', amount: 300, date: '2024-02-10', event: '春节拜年',
    note: '', createdAt: '2024-02-10T08:00:00.000Z'
  },
  {
    id: 'record-009', ledgerId: 'ledger-wedding', person: '李然', relation: '好友',
    direction: 'received', amount: 1000, date: '2025-10-02', event: '婚礼签到台',
    note: '伴郎红包', createdAt: '2025-10-02T08:00:00.000Z'
  },
  {
    id: 'record-010', ledgerId: 'ledger-general', person: '李然', relation: '好友',
    direction: 'given', amount: 1000, date: '2026-06-18', event: '李然婚礼',
    note: '', createdAt: '2026-06-18T08:00:00.000Z'
  },
  {
    id: 'record-011', ledgerId: 'ledger-baby', person: '许静', relation: '表姐',
    direction: 'received', amount: 800, date: '2026-05-01', event: '宝宝满月宴',
    note: '还送了小金锁', createdAt: '2026-05-01T08:00:00.000Z'
  },
  {
    id: 'record-012', ledgerId: 'ledger-general', person: '许静', relation: '表姐',
    direction: 'given', amount: 600, date: '2024-08-12', event: '乔迁贺礼',
    note: '', createdAt: '2024-08-12T08:00:00.000Z'
  },
  {
    id: 'record-013', ledgerId: 'ledger-wedding', person: '张倩', relation: '好友',
    direction: 'received', amount: 1200, date: '2025-10-02', event: '婚礼签到台',
    note: '', createdAt: '2025-10-02T08:00:00.000Z'
  },
  {
    id: 'record-014', ledgerId: 'ledger-general', person: '张倩', relation: '好友',
    direction: 'given', amount: 800, date: '2026-10-06', event: '张倩婚礼',
    note: '', createdAt: '2026-10-06T08:00:00.000Z'
  }
];
