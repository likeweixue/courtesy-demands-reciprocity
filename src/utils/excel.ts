import Taro from '@tarojs/taro';
import type { GiftRecord, Ledger } from '@/types/ledger';

// CSV 字段转义：含逗号 / 引号 / 换行时用双引号包裹，内部引号翻倍
const escapeCsv = (value: string | number): string => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * 把往来记录导出为 Excel 可直接打开的 CSV 文件（带 UTF-8 BOM，中文不乱码）。
 * 纯本地实现，不依赖云端。写入用户目录后调起系统文档预览，用户可转发 / 保存。
 */
export const exportRecordsToExcel = (ledgers: Ledger[], records: GiftRecord[]): void => {
  if (!records.length) {
    Taro.showToast({ title: '暂无数据可导出', icon: 'none' });
    return;
  }

  const ledgerMap = new Map(ledgers.map((ledger) => [ledger.id, ledger.name]));

  const header = ['礼簿', '姓名', '关系', '收/送', '金额(元)', '日期', '事项', '备注'];
  const rows = records.map((record) => [
    ledgerMap.get(record.ledgerId) || '',
    record.person,
    record.relation,
    record.direction === 'received' ? '收到' : '送出',
    record.amount,
    record.date,
    record.event,
    record.note
  ]);

  const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
  // 加 UTF-8 BOM，确保 Excel 打开时中文不乱码
  const content = `\uFEFF${csv}`;

  const fs = Taro.getFileSystemManager();
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filePath = `${Taro.env.USER_DATA_PATH}/礼簿明细_${dateStamp}.csv`;

  fs.writeFile({
    filePath,
    data: content,
    encoding: 'utf8',
    success: () => {
      Taro.openDocument({
        filePath,
        fileType: 'csv',
        showMenu: true,
        fail: (err) => {
          console.error('[Excel] openDocument 失败', err);
          Taro.showToast({ title: '已生成，打开失败请在文件管理查看', icon: 'none' });
        }
      });
    },
    fail: (err) => {
      console.error('[Excel] 写入文件失败', err);
      Taro.showToast({ title: '导出失败，请重试', icon: 'none' });
    }
  });
};
