const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 拉取当前用户的全部礼簿与往来记录（按 _openid 隔离）
exports.main = async () => {
  try {
    const { OPENID } = cloud.getWXContext();
    // 无 openid（非小程序端调用）时直接返回空，避免 where 条件全部 undefined 报错
    if (!OPENID) {
      return { code: 0, message: 'success', data: { ledgers: [], records: [] } };
    }

    const [ledgerRes, recordRes] = await Promise.all([
      db.collection('ledgers').where({ _openid: OPENID }).limit(100).get(),
      db.collection('gift_records').where({ _openid: OPENID }).limit(100).get()
    ]);

    // 去掉数据库内部字段，只返回业务数据
    const strip = (doc) => {
      const { _id, _openid, updatedAt, ...rest } = doc;
      return rest;
    };

    return {
      code: 0,
      message: 'success',
      data: {
        ledgers: (ledgerRes.data || []).map(strip),
        records: (recordRes.data || []).map(strip)
      }
    };
  } catch (err) {
    console.error('[getData] error:', err);
    return { code: -1, message: err.message || '读取数据失败', data: null };
  }
};
