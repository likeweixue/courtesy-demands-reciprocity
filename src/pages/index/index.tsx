import React, { useMemo } from 'react';
import { Button, Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useLedgerStore } from '@/store/ledger';
import { formatMoney, formatShortDate, sortRecordsByDate, sumRecords } from '@/utils/format';
import { calculateCurrentValue } from '@/utils/inflation';
import styles from './index.module.scss';

const LedgersPage: React.FC = () => {
  const { ledgers, records, annualRate, loadData, setActiveLedger, user } = useLedgerStore();

  useDidShow(() => {
    loadData();
  });

  const receivedTotal = sumRecords(records, 'received');
  const givenTotal = sumRecords(records, 'given');

  const ledgerSummaries = useMemo(() => ledgers.map((ledger) => {
    const ledgerRecords = records.filter((record) => record.ledgerId === ledger.id);
    const latest = sortRecordsByDate(ledgerRecords)[0];
    return {
      ledger,
      count: ledgerRecords.length,
      received: sumRecords(ledgerRecords, 'received'),
      given: sumRecords(ledgerRecords, 'given'),
      latest
    };
  }), [ledgers, records]);

  const historicalReceived = useMemo(() => records
    .filter((record) => record.direction === 'received' && calculateCurrentValue(record.amount, record.date, annualRate).years >= 1)
    .sort((a, b) => a.date.localeCompare(b.date))[0], [records, annualRate]);

  const historicalValue = historicalReceived
    ? calculateCurrentValue(historicalReceived.amount, historicalReceived.date, annualRate)
    : null;

  const openRecords = (ledgerId: string): void => {
    setActiveLedger(ledgerId);
    Taro.switchTab({ url: '/pages/records/index' });
  };

  return (
    <View className={styles.page}>
      <View className={styles.topBar}>
        <View className={styles.brand}>
          <View className={styles.logoMark}><Text className={styles.logoSymbol}>↻</Text></View>
          <Text className={styles.brandName}>有来有往</Text>
        </View>
        <Button className={styles.primaryButton} onClick={() => Taro.navigateTo({ url: '/pages/record/create/index' })}>
          记一笔
        </Button>
      </View>

      <View className={styles.pageHeading}>
        <Text className={styles.pageTitle}>礼簿</Text>
        <Text className={styles.pageSubtitle}>把每一份心意，都有来有往地记下</Text>
      </View>

      {!user ? (
        <View className={styles.syncBanner} onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}>
          <Text className={styles.syncBannerIcon}>☁</Text>
          <Text className={styles.syncBannerText}>未登录 · 数据仅存本机，登录可云端同步防丢失</Text>
          <Text className={styles.syncBannerArrow}>去登录 ›</Text>
        </View>
      ) : null}

      <View className={styles.summaryCard}>
        <View className={styles.summaryHeader}>
          <Text className={styles.summaryLabel}>全部礼簿</Text>
          <Text className={styles.summaryCount}>{ledgers.length} 本 · {records.length} 笔</Text>
        </View>
        <View className={styles.summaryStats}>
          <View className={styles.summaryStat}>
            <Text className={styles.statLabel}>累计收礼</Text>
            <Text className={styles.receivedValue}>{formatMoney(receivedTotal)}</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.summaryStat}>
            <Text className={styles.statLabel}>累计送礼</Text>
            <Text className={styles.givenValue}>{formatMoney(givenTotal)}</Text>
          </View>
        </View>
      </View>

      {historicalReceived && historicalValue ? (
        <View className={styles.insightCard}>
          <View className={styles.insightIcon}>i</View>
          <View className={styles.insightContent}>
            <Text className={styles.insightTitle}>历史礼金，今天怎么回？</Text>
            <Text className={styles.insightText}>
              {historicalReceived.date.slice(0, 4)} 年收到 {historicalReceived.person} 的 {formatMoney(historicalReceived.amount)}，按 {annualRate}% 年通胀率约相当于现在 {formatMoney(historicalValue.currentValue)}。
            </Text>
            <Text className={styles.insightLink} onClick={() => Taro.switchTab({ url: '/pages/profile/index' })}>调整折算率 ›</Text>
          </View>
        </View>
      ) : null}

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>我的礼簿</Text>
        <Text className={styles.sectionAction} onClick={() => Taro.navigateTo({ url: '/pages/ledger/create/index' })}>+ 新建礼簿</Text>
      </View>

      {ledgerSummaries.length === 0 ? (
        <View className={styles.emptyCard}>
          <Text className={styles.emptyTitle}>从第一本礼簿开始</Text>
          <Text className={styles.emptyText}>可以按婚礼、满月酒或日常人情分开记录。</Text>
          <Button className={styles.emptyButton} onClick={() => Taro.navigateTo({ url: '/pages/ledger/create/index' })}>新建礼簿</Button>
        </View>
      ) : ledgerSummaries.map(({ ledger, count, received, given, latest }) => (
        <View className={styles.ledgerCard} key={ledger.id} onClick={() => openRecords(ledger.id)}>
          <View className={styles.ledgerTop}>
            <View className={styles.ledgerIdentity}>
              <View className={styles.ledgerIcon} style={{ backgroundColor: ledger.color }}>
                <Text className={styles.ledgerIconText}>{ledger.name.slice(0, 1)}</Text>
              </View>
              <View className={styles.ledgerNameWrap}>
                <Text className={styles.ledgerName}>{ledger.name}</Text>
                <Text className={styles.ledgerDescription}>{ledger.description || '未填写说明'}</Text>
              </View>
            </View>
            <Text className={styles.chevron}>›</Text>
          </View>
          <View className={styles.ledgerStats}>
            <View className={styles.ledgerStat}>
              <Text className={styles.ledgerStatLabel}>收礼</Text>
              <Text className={styles.ledgerReceived}>{formatMoney(received)}</Text>
            </View>
            <View className={styles.ledgerStat}>
              <Text className={styles.ledgerStatLabel}>送礼</Text>
              <Text className={styles.ledgerGiven}>{formatMoney(given)}</Text>
            </View>
            <View className={styles.ledgerStatRight}>
              <Text className={styles.ledgerStatLabel}>记录</Text>
              <Text className={styles.ledgerCount}>{count} 笔</Text>
            </View>
          </View>
          <View className={styles.latestRow}>
            <Text className={styles.latestText}>
              {latest ? `最近：${formatShortDate(latest.date)} · ${latest.person} · ${latest.event}` : '还没有往来记录'}
            </Text>
            <Text className={styles.latestAction}>{latest ? '查看' : '去记录'}</Text>
          </View>
        </View>
      ))}

      <View className={styles.createCard} onClick={() => Taro.navigateTo({ url: '/pages/ledger/create/index' })}>
        <Text className={styles.createPlus}>＋</Text>
        <Text className={styles.createText}>创建一本新的礼簿</Text>
      </View>

      <Text className={styles.footerNote}>人情不是账目，记录是为了不忘每份心意</Text>
    </View>
  );
};

export default LedgersPage;
