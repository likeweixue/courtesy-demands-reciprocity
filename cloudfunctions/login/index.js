const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// 获取当前用户的 openid（微信静默登录，无需授权弹窗）
exports.main = async () => {
  try {
    const wxContext = cloud.getWXContext();
    return {
      code: 0,
      message: 'success',
      data: { openid: wxContext.OPENID }
    };
  } catch (err) {
    console.error('[login] error:', err);
    return { code: -1, message: err.message || '登录失败', data: null };
  }
};
