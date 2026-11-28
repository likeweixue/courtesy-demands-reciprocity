import React, { useMemo, useState } from 'react';
import { Button, Input, ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import GiftRecordItem from '@/components/GiftRecordItem';
import { useLedgerStore } from '@/store/ledger';
import type { GiftDirection, GiftRecord } from '@/types/ledger';
import { formatMoney, monthTitle, sortRecordsByDate, sumRecords } from '@/utils/format';
import styles from './index.module.scss';

type DirectionFilter = 'all' | GiftDirection;

const directionFilters: { key: DirectionFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'received', label: '收礼' },
  { key: 'given', label: '送礼' }
];

const RecordsPage: React.FC = () => {
  const { ledgers, records, activeLedgerId, annualRate, loadData, setActiveLedger } = useLedgerStore();
  const [direction, setDirection] = useState<DirectionFilter>('all');
  const [keyword, setKeyword] = useState('');

  useDidShow(() => {
    loadData();
  });

  const ledgerNames = useMemo(() => new Map(ledgers.map((ledger) => [ledger.id, ledger.name])), [ledgers]);

  const filteredRecords = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return records.filter((record) => {
      if (activeLedgerId !== 'all' && record.ledgerId !== activeLedgerId) return false;
      if (direction !== 'all' && record.direction !== direction) return false;
      if (!normalizedKeyword) return true;
      return [record.person, record.event, record.relation, record.note]
        .some((text) => text.toLowerCase().includes(normalizedKeyword));
    });
  }, [records, activeLedgerId, direction, keyword]);

  const groupedRecords = useMemo(() => {
    const groups: Record<string, GiftRecord[]> = {};
    sortRecordsByDate(filteredRecords).forEach((record) => {
      const month = record.date.slice(0, 7);
      if (!groups[month]) groups[month] = [];
      groups[month].push(record);
    });
    return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map((month) => ({
      month,
      items: groups[month]
    }));
  }, [filteredRecords]);

  const openPerson = (person: string): void => {
    Taro.navigateTo({ url: `/pages/person/detail/index?person=${encodeURIComponent(person)}` });
  };

  const createRecord = (): void => {
    const query = activeLedgerId === 'all' ? '' : `?ledgerId=${activeLedgerId}`;
    Taro.navigateTo({ url: `/pages/record/create/index${query}` });
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.heading}>
          <Text className={styles.title}>往来记录</Text>
          <Text className={styles.subtitle}>每一笔心意，都能沿着时间找到</Text>
        </View>
        <Button className={styles.addButton} onClick={createRecord}>＋ 记一笔</Button>
      </View>

      <View className={styles.searchBox}>
        <Text className={styles.searchIcon}>⌕</Text>
        <Input
          className={styles.searchInput}
          value={keyword}
          onInput={(event) => setKeyword(event.detail.value)}
          placeholder="搜索亲友、场合或备注"
          placeholderClass={styles.searchPlaceholder}
        />
        {keyword ? <Text className={styles.clearButton} onClick={() => setKeyword('')}>×</Text> : null}
      </View>

      <ScrollView scrollX className={styles.ledgerScroller} showScrollbar={false}>
        <View
          className={classnames(styles.ledgerChip, activeLedgerId === 'all' && styles.activeChip)}
          onClick={() => setActiveLedger('all')}
        >全部礼簿</View>
        {ledgers.map((ledger) => (
          <View
            key={ledger.id}
            className={classnames(styles.ledgerChip, activeLedgerId === ledger.id && styles.activeChip)}
            onClick={() => setActiveLedger(ledger.id)}
          >{ledger.name}</View>
        ))}
      </ScrollView>

      <View className={styles.filterBar}>
        {directionFilters.map((filter) => (
          <View
            key={filter.key}
            className={classnames(styles.filterItem, direction === filter.key && styles.activeFilter)}
            onClick={() => setDirection(filter.key)}
          >{filter.label}</View>
        ))}
      </View>

      <View className={styles.resultSummary}>
        <Text className={styles.resultCount}>{filteredRecords.length} 笔往来</Text>
        <Text className={styles.resultMoney}>
          收 {formatMoney(sumRecords(filteredRecords, 'received'))} · 送 {formatMoney(sumRecords(filteredRecords, 'given'))}
        </Text>
      </View>

      {groupedRecords.length === 0 ? (
        <View className={styles.emptyCard}>
          <View className={styles.emptyIcon}>↻</View>
          <Text className={styles.emptyTitle}>{keyword ? '没有找到相关记录' : '还没有往来记录'}</Text>
          <Text className={styles.emptyText}>{keyword ? '试试搜索其他亲友或场合。' : '记下第一笔心意，之后就能查看完整时间线。'}</Text>
          {!keyword ? <Button className={styles.emptyButton} onClick={createRecord}>记第一笔</Button> : null}
        </View>
      ) : groupedRecords.map((group) => (
        <View className={styles.monthGroup} key={group.month}>
          <View className={styles.monthHeader}>
            <Text className={styles.monthTitle}>{monthTitle(group.month)}</Text>
            <Text className={styles.monthCount}>{group.items.length} 笔</Text>
          </View>
          {group.items.map((record) => (
            <GiftRecordItem
              key={record.id}
              record={record}
              ledgerName={ledgerNames.get(record.ledgerId) || '未分类礼簿'}
              annualRate={annualRate}
              onClick={() => openPerson(record.person)}
            />
          ))}
        </View>
      ))}

      <Text className={styles.timelineTip}>点击记录，可查看与这位亲友的完整往来时间线</Text>
    </View>
  );
};

export default RecordsPage;
