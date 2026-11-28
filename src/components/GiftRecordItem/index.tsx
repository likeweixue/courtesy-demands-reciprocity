import React from 'react';
import { Text, View } from '@tarojs/components';
import classnames from 'classnames';
import type { GiftRecord } from '@/types/ledger';
import { formatMoney, formatShortDate } from '@/utils/format';
import { calculateCurrentValue } from '@/utils/inflation';
import styles from './index.module.scss';

interface GiftRecordItemProps {
  record: GiftRecord;
  ledgerName: string;
  annualRate: number;
  showLedger?: boolean;
  onClick: () => void;
}

const GiftRecordItem: React.FC<GiftRecordItemProps> = ({
  record,
  ledgerName,
  annualRate,
  showLedger = true,
  onClick
}) => {
  const isReceived = record.direction === 'received';
  const inflation = calculateCurrentValue(record.amount, record.date, annualRate);
  const showInflation = isReceived && inflation.years >= 1;

  return (
    <View className={styles.recordCard} onClick={onClick}>
      <View className={styles.recordTop}>
        <View className={styles.eventWrap}>
          <Text className={classnames(styles.directionBadge, isReceived ? styles.received : styles.given)}>
            {isReceived ? '收礼' : '送礼'}
          </Text>
          <Text className={styles.eventName}>{record.event}</Text>
        </View>
        <Text className={classnames(styles.amount, isReceived ? styles.amountReceived : styles.amountGiven)}>
          {isReceived ? '+' : '-'}{formatMoney(record.amount)}
        </Text>
      </View>
      <View className={styles.personRow}>
        <Text className={styles.personName}>{record.person}</Text>
        {record.relation ? <Text className={styles.relation}>{record.relation}</Text> : null}
      </View>
      <View className={styles.metaRow}>
        <Text className={styles.metaText}>
          {formatShortDate(record.date)}{showLedger && ledgerName ? ` · ${ledgerName}` : ''}
        </Text>
        <Text className={styles.chevron}>›</Text>
      </View>
      {showInflation ? (
        <View className={styles.inflationHint}>
          <Text className={styles.infoIcon}>i</Text>
          <Text className={styles.inflationText}>
            当年 {formatMoney(record.amount)} 约相当于现在 {formatMoney(inflation.currentValue)} · 按 {annualRate}% 折算
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default GiftRecordItem;
