import React, { useState } from 'react';
import { Button, Input, Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { useLedgerStore } from '@/store/ledger';
import styles from './index.module.scss';

const colorOptions = ['#0051c3', '#7c3aed', '#047857', '#b42318', '#475569'];

const CreateLedgerPage: React.FC = () => {
  const addLedger = useLedgerStore((state) => state.addLedger);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(colorOptions[0]);

  const submit = (): void => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Taro.showToast({ title: '请填写礼簿名称', icon: 'none' });
      return;
    }
    addLedger({ name: trimmedName, description: description.trim(), color });
    Taro.showToast({ title: '礼簿已创建', icon: 'success' });
    if (Taro.getCurrentPages().length > 1) {
      Taro.navigateBack();
    } else {
      Taro.switchTab({ url: '/pages/index/index' });
    }
  };

  return (
    <View className={styles.page}>
      <View className={styles.intro}>
        <View className={styles.introIcon} style={{ backgroundColor: color }}><Text>{name.trim().slice(0, 1) || '礼'}</Text></View>
        <View className={styles.introText}>
          <Text className={styles.introTitle}>分场景，记得更清楚</Text>
          <Text className={styles.introDescription}>婚礼、满月酒、日常人情都可以单独成册。</Text>
        </View>
      </View>

      <View className={styles.formCard}>
        <View className={styles.field}>
          <Text className={styles.label}>礼簿名称 <Text className={styles.required}>*</Text></Text>
          <Input
            className={styles.input}
            value={name}
            onInput={(event) => setName(event.detail.value)}
            placeholder="例如：日常人情、我们的婚礼"
            placeholderClass={styles.placeholder}
            maxlength={20}
          />
          <Text className={styles.charCount}>{name.length}/20</Text>
        </View>
        <View className={styles.fieldLast}>
          <Text className={styles.label}>礼簿说明</Text>
          <Input
            className={styles.input}
            value={description}
            onInput={(event) => setDescription(event.detail.value)}
            placeholder="选填，例如日期或用途"
            placeholderClass={styles.placeholder}
            maxlength={40}
          />
        </View>
      </View>

      <View className={styles.colorCard}>
        <Text className={styles.label}>标识颜色</Text>
        <View className={styles.colorList}>
          {colorOptions.map((option) => (
            <View
              key={option}
              className={classnames(styles.colorOption, color === option && styles.selectedColor)}
              style={{ backgroundColor: option }}
              onClick={() => setColor(option)}
            >{color === option ? <Text className={styles.colorCheck}>✓</Text> : null}</View>
          ))}
        </View>
      </View>

      <Button className={styles.submitButton} onClick={submit}>创建礼簿</Button>
      <Text className={styles.footerTip}>创建后即可添加收礼和送礼记录</Text>
    </View>
  );
};

export default CreateLedgerPage;
