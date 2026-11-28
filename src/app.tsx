import React, { useEffect } from 'react';
import Taro, { useDidShow, useDidHide } from '@tarojs/taro';
import { CLOUD_ENV_ID, isCloudConfigured } from '@/config/cloud';
// 全局样式
import './app.scss';

function App(props) {
  useEffect(() => {
    // 仅微信端初始化云开发；H5 走 services/cloud.ts 的 mock
    if (process.env.TARO_ENV === 'weapp' && isCloudConfigured()) {
      try {
        Taro.cloud.init({
          env: CLOUD_ENV_ID,
          traceUser: true
        });
      } catch (error) {
        console.error('[App] 云开发初始化失败', error);
      }
    }
  }, []);

  // 对应 onShow
  useDidShow(() => {});

  // 对应 onHide
  useDidHide(() => {});

  return props.children;
}

export default App;
