import React, { useMemo } from 'react';
import { Button, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useLedgerStore } from '@/store/ledger';
import { formatDate, formatMoney, sortRecordsByDate, sumRecords } from '@/utils/format';
import { calculateCurrentValue } from '@/utils/inflation';
import styles from './index.module.scss';

const PersonDetailPage: React.FC = () => {
  const router = useRouter();
  const { ledgers, records, annualRate, loadData } = useLedgerStore();
  const person = router.params.person ? decodeURIComponent(router.params.person) : '';

  useDidShow(() => {
    loadData();
  });

  const personRecords = useMemo(() => sortRecordsByDate(
    records.filter((record) => record.person === person)
  ), [records, person]);

  const ledgerNames = useMemo(() => new Map(ledgers.map((ledger) => [ledger.id, ledger.name])), [ledgers]);
  const relation = personRecords.find((record) => record.relation)?.relation || '亲友';
  const receivedTotal = sumRecords(personRecords, 'received');
  const givenTotal = sumRecords(personRecords, 'given');

  const referenceRecord = personRecords
    .filter((record) => record.direction === 'received' && calculateCurrentValue(record.amount, record.date, annualRate).years >= 1)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const referenceValue = referenceRecord
    ? calculateCurrentValue(referenceRecord.amount, referenceRecord.date, annualRate)
    : null;

  const addRecord = (): void => {
    Taro.navigateTo({ url: `/pages/record/create/index?person=${encodeURIComponent(person)}` });
  };

  return (
    <View className={styles.page}>
      <View className={styles.personCard}>
        <View className={styles.avatar}><Text className={styles.avatarText}>{person.slice(0, 1) || '友'}</Text></View>
        <Text className={styles.personName}>{person || '未命名亲友'}</Text>
        <Text className={styles.relation}>{relation} · {personRecords.length} 笔往来</Text>
        <View className={styles.personStats}>
          <View className={styles.personStat}>
            <Text className={styles.statLabel}>TA 送给我</Text>
            <Text className={styles.receivedValue}>{formatMoney(receivedTotal)}</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.personStat}>
            <Text className={styles.statLabel}>我送给 TA</Text>
            <Text className={styles.givenValue}>{formatMoney(givenTotal)}</Text>
          </View>
        </View>
      </View>

      {referenceRecord && referenceValue ? (
        <View className={styles.referenceCard}>
          <View className={styles.referenceHeader}>
            <Text className={styles.referenceTitle}>回礼参考</Text>
            <Text className={styles.referenceBadge}>按 {annualRate}% 年通胀率</Text>
          </View>
          <Text className={styles.referenceText}>
            {referenceRecord.date.slice(0, 4)} 年 {referenceRecord.event}收到 {formatMoney(referenceRecord.amount)}，今天约相当于 <Text className={styles.referenceAmount}>{formatMoney(referenceValue.currentValue)}</Text>
          </Text>
          <Text className={styles.referenceNote}>仅作购买力参考，实际回礼还需结合关系、场合与当地习俗。</Text>
        </View>
      ) : null}

      <View className={styles.timelineHeader}>
        <Text className={styles.timelineTitle}>往来时间线</Text>
        <Text className={styles.timelineSubtitle}>按日期由近到远</Text>
      </View>

      {personRecords.length === 0 ? (
        <View className={styles.emptyCard}><Text className={styles.emptyText}>还没有与 TA 的往来记录</Text></View>
      ) : (
        <View className={styles.timeline}>
          {personRecords.map((record, index) => {
            const isReceived = record.direction === 'received';
            const inflation = calculateCurrentValue(record.amount, record.date, annualRate);
            return (
              <View className={styles.timelineItem} key={record.id}>
                <View className={styles.dateColumn}>
                  <Text className={styles.dateMonth}>{record.date.slice(5).replace('-', '.')}</Text>
                  <Text className={styles.dateYear}>{record.date.slice(0, 4)}</Text>
                </View>
                <View className={styles.railColumn}>
                  <View className={classnames(styles.timelineDot, isReceived ? styles.receivedDot : styles.givenDot)} />
                  {index < personRecords.length - 1 ? <View className={styles.timelineLine} /> : null}
                </View>
                <View className={styles.timelineCard}>
                  <View className={styles.recordHeader}>
                    <Text className={classnames(styles.directionBadge, isReceived ? styles.receivedBadge : styles.givenBadge)}>
                      {isReceived ? '收到 TA 的礼' : '送给 TA 的礼'}
                    </Text>
                    <Text className={classnames(styles.recordAmount, isReceived && styles.receivedAmount)}>
                      {isReceived ? '+' : '-'}{formatMoney(record.amount)}
                    </Text>
                  </View>
                  <Text className={styles.eventName}>{record.event}</Text>
                  <Text className={styles.recordMeta}>{formatDate(record.date)} · {ledgerNames.get(record.ledgerId) || '未分类礼簿'}</Text>
                  {record.note ? <Text className={styles.recordNote}>{record.note}</Text> : null}
                  {isReceived && inflation.years >= 1 ? (
                    <View className={styles.inflationHint}>
                      <Text className={styles.inflationText}>当年金额约相当于现在 {formatMoney(inflation.currentValue)} · 购买力参考</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View className={styles.bottomBar}>
        <Button className={styles.addButton} onClick={addRecord}>＋ 与 TA 记一笔</Button>
      </View>
    </View>
  );
};

export default PersonDetailPage;
