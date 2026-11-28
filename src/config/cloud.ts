// 微信云开发环境 ID。已通过 CloudBase MCP 开通并绑定（上海地域，体验版）。
export const CLOUD_ENV_ID = 'uneven-sturgeon-d7flgbxi596d13d1';

export const isCloudConfigured = (): boolean => Boolean(CLOUD_ENV_ID && CLOUD_ENV_ID.trim());
