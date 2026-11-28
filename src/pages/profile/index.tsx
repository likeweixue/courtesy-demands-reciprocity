import React, { useState } from 'react';
import { Button, Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useLedgerStore } from '@/store/ledger';
import { formatMoney, yearsAgoString } from '@/utils/format';
import { calculateCurrentValue } from '@/utils/inflation';
import { exportRecordsToExcel } from '@/utils/excel';
import styles from './index.module.scss';

const APP_VERSION = 'v1.2.0';
const REPO_URL = 'https://github.com/likeweixue/courtesy-demands-reciprocity';

const ProfilePage: React.FC = () => {
  const {
    ledgers,
    records,
    annualRate,
    loadData,
    setAnnualRate,
    clearData,
    resetDemo,
    user,
    mode,
    syncing,
    lastSyncAt,
    login,
    logout,
    pushCloud
  } = useLedgerStore();

  const [showAbout, setShowAbout] = useState(false);

  useDidShow(() => {
    loadData();
  });

  const peopleCount = new Set(records.map((record) => record.person)).size;
  const exampleValue = calculateCurrentValue(100, yearsAgoString(10), annualRate).currentValue;

  const formatSyncTime = (iso: string): string => {
    try {
      const d = new Date(iso);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch {
      return '';
    }
  };

  const exportData = async (): Promise<void> => {
    try {
      const data = JSON.stringify({ app: '有来有往账本', exportedAt: new Date().toISOString(), annualRate, ledgers, records }, null, 2);
      await Taro.setClipboardData({ data });
      Taro.showToast({ title: '备份已复制', icon: 'success' });
    } catch (error) {
      console.error('[Profile] 导出数据失败', error);
      Taro.showToast({ title: '导出失败，请重试', icon: 'none' });
    }
  };

  const confirmClear = async (): Promise<void> => {
    const result = await Taro.showModal({
      title: '清空全部数据？',
      content: '将删除所有礼簿和往来记录，此操作无法撤销。建议先导出备份。',
      confirmText: '确认清空',
      confirmColor: '#b42318'
    });
    if (result.confirm) {
      clearData();
      Taro.showToast({ title: '已清空', icon: 'success' });
    }
  };

  const confirmReset = async (): Promise<void> => {
    const result = await Taro.showModal({
      title: '恢复示例数据？',
      content: '当前数据会被示例礼簿和记录替换，建议先导出备份。',
      confirmText: '恢复示例'
    });
    if (result.confirm) {
      resetDemo();
      Taro.showToast({ title: '已恢复示例', icon: 'success' });
    }
  };

  const downloadExcel = (): void => {
    exportRecordsToExcel(ledgers, records);
  };

  const copyRepoUrl = async (): Promise<void> => {
    try {
      await Taro.setClipboardData({ data: REPO_URL });
      Taro.showToast({ title: '开源地址已复制', icon: 'success' });
    } catch (error) {
      console.error('[Profile] 复制地址失败', error);
      Taro.showToast({ title: '复制失败，请手动记录', icon: 'none' });
    }
  };

  return (
    <View className={styles.page}>
      <View className={styles.brandCard}>
        <View className={styles.logoMark}><Text className={styles.logoSymbol}>↻</Text></View>
        <Text className={styles.appName}>有来有往账本</Text>
        <Text className={styles.appSlogan}>礼尚往来，心意有据可循</Text>
        <View className={user ? styles.cloudBadge : styles.localBadge}>
          <View className={styles.statusDot} />
          <Text>{mode === 'cloud' ? '数据已同步到微信云端' : '数据仅保存在本机'}</Text>
        </View>
      </View>

      {!user ? (
        <View className={styles.authCard}>
          <View className={styles.authIcon}>☁</View>
          <View className={styles.authContent}>
            <Text className={styles.authTitle}>登录微信，云端同步防丢失</Text>
            <Text className={styles.authDesc}>现在数据只在本机。清除缓存、换手机或重装后可能丢失，登录后自动备份到微信云端，多设备可查看。</Text>
          </View>
          <Button className={styles.loginButton} loading={syncing} onClick={login}>微信登录</Button>
        </View>
      ) : (
        <View className={styles.authCard}>
          <View className={styles.authIconOk}>✓</View>
          <View className={styles.authContent}>
            <Text className={styles.authTitle}>已登录 · 云端同步</Text>
            <Text className={styles.authDesc}>
              账号 {user.openid.slice(0, 4)}****{user.openid.slice(-4)}
              {lastSyncAt ? ` · 上次同步 ${formatSyncTime(lastSyncAt)}` : ''}
            </Text>
          </View>
          <View className={styles.authActions}>
            <Button className={styles.secondaryButton} loading={syncing} onClick={pushCloud}>立即同步</Button>
            <Button className={styles.logoutButton} onClick={logout}>退出</Button>
          </View>
        </View>
      )}

      <View className={styles.statsCard}>
        <View className={styles.statItem}><Text className={styles.statValue}>{ledgers.length}</Text><Text className={styles.statLabel}>礼簿</Text></View>
        <View className={styles.statDivider} />
        <View className={styles.statItem}><Text className={styles.statValue}>{peopleCount}</Text><Text className={styles.statLabel}>亲友</Text></View>
        <View className={styles.statDivider} />
        <View className={styles.statItem}><Text className={styles.statValue}>{records.length}</Text><Text className={styles.statLabel}>往来记录</Text></View>
      </View>

      <Text className={styles.sectionTitle}>购买力折算</Text>
      <View className={styles.rateCard}>
        <View className={styles.cardHeading}>
          <View className={styles.cardHeadingText}>
            <Text className={styles.cardTitle}>年通胀率</Text>
            <Text className={styles.cardSubtitle}>用于估算历史礼金在今天的参考价值</Text>
          </View>
          <Text className={styles.rateValue}>{annualRate.toFixed(1)}%</Text>
        </View>
        <View className={styles.rateControl}>
          <Button className={styles.rateButton} disabled={annualRate <= 0} onClick={() => setAnnualRate(annualRate - 0.5)}>−</Button>
          <View className={styles.rateTrack}><View className={styles.rateProgress} style={{ width: `${annualRate / 15 * 100}%` }} /></View>
          <Button className={styles.rateButton} disabled={annualRate >= 15} onClick={() => setAnnualRate(annualRate + 0.5)}>＋</Button>
        </View>
        <View className={styles.exampleBox}>
          <Text className={styles.exampleLabel}>举个例子</Text>
          <Text className={styles.exampleText}>10 年前收到的 {formatMoney(100)}，按当前折算率约相当于今天的 <Text className={styles.exampleAmount}>{formatMoney(exampleValue)}</Text></Text>
        </View>
        <Text className={styles.formulaNote}>计算公式：历史金额 ×（1 + 年通胀率）^ 年数。结果仅供回礼时参考，并非必须按此金额回礼。</Text>
      </View>

      <Text className={styles.sectionTitle}>数据管理</Text>
      <View className={styles.settingsCard}>
        <Button className={styles.settingRow} onClick={downloadExcel}>
          <View className={styles.settingText}><Text className={styles.settingTitle}>下载 Excel 表格</Text><Text className={styles.settingDescription}>把全部往来记录导出为表格，可用 Excel / WPS 打开</Text></View>
          <Text className={styles.chevron}>›</Text>
        </Button>
        <Button className={styles.settingRow} onClick={exportData}>
          <View className={styles.settingText}><Text className={styles.settingTitle}>导出数据备份</Text><Text className={styles.settingDescription}>复制 JSON 数据，可粘贴到备忘录保存</Text></View>
          <Text className={styles.chevron}>›</Text>
        </Button>
        <Button className={styles.settingRow} onClick={confirmReset}>
          <View className={styles.settingText}><Text className={styles.settingTitle}>恢复示例数据</Text><Text className={styles.settingDescription}>重新载入演示礼簿和往来记录</Text></View>
          <Text className={styles.chevron}>›</Text>
        </Button>
        <Button className={styles.settingRowLast} onClick={confirmClear}>
          <View className={styles.settingText}><Text className={styles.dangerTitle}>清空全部数据</Text><Text className={styles.settingDescription}>删除本机全部礼簿与记录</Text></View>
          <Text className={styles.chevron}>›</Text>
        </Button>
      </View>

      <View className={styles.privacyNote}>
        <Text className={styles.privacyTitle}>关于数据安全</Text>
        <Text className={styles.privacyText}>登录后数据保存在微信云开发数据库，按你的微信身份隔离，他人无法读取。未登录时仅保存在当前设备，清除缓存或更换设备可能丢失，重要记录可导出备份。</Text>
      </View>

      <Text className={styles.version} onClick={() => setShowAbout(true)}>有来有往账本 · {APP_VERSION}</Text>

      {showAbout && (
        <View className={styles.aboutMask} onClick={() => setShowAbout(false)}>
          <View className={styles.aboutCard} onClick={(e) => e.stopPropagation()}>
            <View className={styles.aboutLogo}><Text className={styles.aboutLogoSymbol}>↻</Text></View>
            <Text className={styles.aboutName}>有来有往账本</Text>
            <Text className={styles.aboutSlogan}>礼尚往来，心意有据可循</Text>
            <View className={styles.aboutDivider} />
            <View className={styles.aboutRow}>
              <Text className={styles.aboutLabel}>版本</Text>
              <Text className={styles.aboutValue}>{APP_VERSION}</Text>
            </View>
            <View className={styles.aboutRow}>
              <Text className={styles.aboutLabel}>开发者</Text>
              <Text className={styles.aboutValue}>Trae AI · 麻昌生</Text>
            </View>
            <View className={styles.aboutRow}>
              <Text className={styles.aboutLabel}>开源地址</Text>
              <Text className={styles.aboutLink} onClick={copyRepoUrl}>{REPO_URL}</Text>
            </View>
            <View className={styles.aboutDivider} />
            <Text className={styles.aboutHint}>点击开源地址可复制链接</Text>
            <Button className={styles.aboutClose} onClick={() => setShowAbout(false)}>知道了</Button>
          </View>
        </View>
      )}
    </View>
  );
};

export default ProfilePage;
