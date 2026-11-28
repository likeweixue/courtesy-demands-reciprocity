import React, { useState } from 'react';
import { Button, Input, Picker, Text, Textarea, View } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import { useLedgerStore } from '@/store/ledger';
import type { GiftDirection } from '@/types/ledger';
import { formatMoney, todayString } from '@/utils/format';
import { calculateCurrentValue } from '@/utils/inflation';
import styles from './index.module.scss';

const CreateRecordPage: React.FC = () => {
  const router = useRouter();
  const { ledgers, annualRate, loadData, addRecord } = useLedgerStore();
  const initialPerson = router.params.person ? decodeURIComponent(router.params.person) : '';
  const [selectedLedgerId, setSelectedLedgerId] = useState(router.params.ledgerId || '');
  const [direction, setDirection] = useState<GiftDirection>('received');
  const [person, setPerson] = useState(initialPerson);
  const [relation, setRelation] = useState('');
  const [amount, setAmount] = useState('');
  const [eventName, setEventName] = useState('');
  const [date, setDate] = useState(todayString());
  const [note, setNote] = useState('');

  useDidShow(() => {
    loadData();
  });

  const selectedLedgerIndex = Math.max(0, ledgers.findIndex((ledger) => ledger.id === selectedLedgerId));
  const selectedLedger = ledgers[selectedLedgerIndex];
  const numericAmount = Number(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const inflation = calculateCurrentValue(validAmount ? numericAmount : 0, date, annualRate);
  const showInflation = direction === 'received' && validAmount && inflation.years >= 1;

  const finish = (): void => {
    if (Taro.getCurrentPages().length > 1) {
      Taro.navigateBack();
    } else {
      Taro.switchTab({ url: '/pages/records/index' });
    }
  };

  const submit = (): void => {
    if (!selectedLedger) {
      Taro.showToast({ title: '请先创建礼簿', icon: 'none' });
      return;
    }
    if (!person.trim()) {
      Taro.showToast({ title: '请填写亲友姓名', icon: 'none' });
      return;
    }
    if (!validAmount) {
      Taro.showToast({ title: '请输入正确金额', icon: 'none' });
      return;
    }
    if (!eventName.trim()) {
      Taro.showToast({ title: '请填写往来场合', icon: 'none' });
      return;
    }
    addRecord({
      ledgerId: selectedLedger.id,
      person: person.trim(),
      relation: relation.trim(),
      direction,
      amount: Math.round(numericAmount * 100) / 100,
      date,
      event: eventName.trim(),
      note: note.trim()
    });
    Taro.showToast({ title: '已记下', icon: 'success' });
    finish();
  };

  if (ledgers.length === 0) {
    return (
      <View className={styles.page}>
        <View className={styles.noLedgerCard}>
          <Text className={styles.noLedgerTitle}>先创建一本礼簿</Text>
          <Text className={styles.noLedgerText}>往来记录需要归属到一本礼簿中。</Text>
          <Button className={styles.submitButton} onClick={() => Taro.navigateTo({ url: '/pages/ledger/create/index' })}>新建礼簿</Button>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.directionSwitch}>
        <View className={classnames(styles.directionItem, direction === 'received' && styles.receivedActive)} onClick={() => setDirection('received')}>
          <Text className={styles.directionTitle}>我收到了</Text><Text className={styles.directionDescription}>收礼 · 对方给我</Text>
        </View>
        <View className={classnames(styles.directionItem, direction === 'given' && styles.givenActive)} onClick={() => setDirection('given')}>
          <Text className={styles.directionTitle}>我送出了</Text><Text className={styles.directionDescription}>送礼 · 我给对方</Text>
        </View>
      </View>

      <View className={styles.amountCard}>
        <Text className={styles.amountLabel}>礼金金额</Text>
        <View className={styles.amountInputRow}>
          <Text className={styles.currency}>¥</Text>
          <Input
            className={styles.amountInput}
            type="digit"
            value={amount}
            onInput={(event) => setAmount(event.detail.value)}
            placeholder="0.00"
            placeholderClass={styles.amountPlaceholder}
          />
        </View>
      </View>

      {showInflation ? (
        <View className={styles.inflationCard}>
          <View className={styles.infoIcon}>i</View>
          <View className={styles.inflationContent}>
            <Text className={styles.inflationTitle}>这笔钱是 {inflation.years.toFixed(1)} 年前收到的</Text>
            <Text className={styles.inflationText}>按 {annualRate}% 年通胀率，当时 {formatMoney(numericAmount)} 约相当于现在 <Text className={styles.currentValue}>{formatMoney(inflation.currentValue)}</Text>，准备回礼时可作参考。</Text>
          </View>
        </View>
      ) : null}

      <View className={styles.formCard}>
        <View className={styles.field}>
          <Text className={styles.label}>亲友姓名 <Text className={styles.required}>*</Text></Text>
          <Input className={styles.input} value={person} onInput={(event) => setPerson(event.detail.value)} placeholder="对方怎么称呼" placeholderClass={styles.placeholder} maxlength={20} />
        </View>
        <View className={styles.field}>
          <Text className={styles.label}>关系</Text>
          <Input className={styles.input} value={relation} onInput={(event) => setRelation(event.detail.value)} placeholder="选填，例如：同学、长辈" placeholderClass={styles.placeholder} maxlength={12} />
        </View>
        <View className={styles.field}>
          <Text className={styles.label}>往来场合 <Text className={styles.required}>*</Text></Text>
          <Input className={styles.input} value={eventName} onInput={(event) => setEventName(event.detail.value)} placeholder="例如：婚礼、乔迁、宝宝满月" placeholderClass={styles.placeholder} maxlength={30} />
        </View>
        <View className={styles.field}>
          <Text className={styles.label}>所属礼簿</Text>
          <Picker mode="selector" range={ledgers} rangeKey="name" value={selectedLedgerIndex} onChange={(event) => setSelectedLedgerId(ledgers[Number(event.detail.value)].id)}>
            <View className={styles.pickerValue}><Text>{selectedLedger?.name}</Text><Text className={styles.pickerArrow}>⌄</Text></View>
          </Picker>
        </View>
        <View className={styles.fieldLast}>
          <Text className={styles.label}>往来日期</Text>
          <Picker mode="date" value={date} onChange={(event) => setDate(event.detail.value)}>
            <View className={styles.pickerValue}><Text>{date}</Text><Text className={styles.pickerArrow}>⌄</Text></View>
          </Picker>
        </View>
      </View>

      <View className={styles.noteCard}>
        <Text className={styles.label}>备注</Text>
        <Textarea className={styles.textarea} value={note} onInput={(event) => setNote(event.detail.value)} placeholder="选填，礼物、桌号或其他想记住的细节" placeholderClass={styles.placeholder} maxlength={200} />
        <Text className={styles.noteCount}>{note.length}/200</Text>
      </View>

      <Button className={styles.submitButton} onClick={submit}>保存记录</Button>
      <Text className={styles.footerTip}>保存后可在亲友时间线中查看这笔往来</Text>
    </View>
  );
};

export default CreateRecordPage;
