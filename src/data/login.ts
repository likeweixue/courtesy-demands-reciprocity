import Taro from '@tarojs/taro';

// H5 预览环境下模拟微信登录，返回一个稳定的 mock openid
const MOCK_AUTH_KEY = 'mock-cloud-auth';

export default function login(): { openid: string } {
  let openid = '';
  try {
    openid = Taro.getStorageSync(MOCK_AUTH_KEY) || '';
  } catch {
    openid = '';
  }
  if (!openid) {
    openid = `mock_openid_${Math.random().toString(36).slice(2, 10)}`;
    try {
      Taro.setStorageSync(MOCK_AUTH_KEY, openid);
    } catch {
      // ignore
    }
  }
  return { openid };
}
