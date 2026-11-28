const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 全量覆盖保存当前用户的数据（客户端传 ledgers + records，服务端按 _openid 先删后写）
exports.main = async (event) => {
  try {
    const { OPENID } = cloud.getWXContext();
    // 无 openid（非小程序端调用）时不执行任何写入，直接返回成功
    if (!OPENID) {
      return { code: 0, message: 'success', data: { ledgerCount: 0, recordCount: 0 } };
    }
    const ledgers = Array.isArray(event.ledgers) ? event.ledgers : [];
    const records = Array.isArray(event.records) ? event.records : [];

    // 先删除该用户旧数据（云函数服务端无 20 条条数限制）
    await db.collection('ledgers').where({ _openid: OPENID }).remove();
    await db.collection('gift_records').where({ _openid: OPENID }).remove();

    for (const ledger of ledgers) {
      await db.collection('ledgers').add({
        data: { ...ledger, _openid: OPENID, updatedAt: db.serverDate() }
      });
    }
    for (const record of records) {
      await db.collection('gift_records').add({
        data: { ...record, _openid: OPENID, updatedAt: db.serverDate() }
      });
    }

    return {
      code: 0,
      message: 'success',
      data: { ledgerCount: ledgers.length, recordCount: records.length }
    };
  } catch (err) {
    console.error('[saveData] error:', err);
    return { code: -1, message: err.message || '保存数据失败', data: null };
  }
};
