# 有来有往账本 · Courtesy demands reciprocity

> 礼尚往来，心意有据可循。

一款帮你记录人情往来的微信小程序。谁家办喜事随了多少、哪年收过谁的礼、回礼该参考多少，全部记清楚，还能按通胀率折算历史礼金的今日价值，让回礼不犯难。

## ✨ 功能特性

- **礼簿管理**：按场合创建多个礼簿（婚礼、满月、乔迁、生日……），各自独立记录。
- **往来记录**：记录每一笔收礼 / 送礼，包含姓名、关系、金额、日期、事项、备注。
- **人物汇总**：按亲友查看与 TA 的全部往来，收支一目了然。
- **购买力折算**：自定义年通胀率，把历史礼金折算成今天的参考金额，辅助回礼决策（仅供参考，非强制）。
- **数据安全**：默认仅保存在本机；支持一键导出 Excel 表格（CSV，Excel / WPS 可直接打开，中文不乱码）和 JSON 备份。
- **云端同步**：微信登录后数据同步到云开发数据库，按微信身份隔离，换设备不丢失（未登录时数据仅存本机）。
- **关于面板**：点击底部版本号可查看版本、开发者与开源地址。

## 🛠 技术栈

| 分类 | 选型 |
| --- | --- |
| 跨端框架 | [Taro](https://taro.zone/) 4.1.9 |
| UI 框架 | React 18 + TypeScript |
| 样式 | Sass（CSS Modules） |
| 状态管理 | Zustand |
| 时间处理 | Day.js |
| 后端 | 微信云开发（云函数 + pgdoc 文档数据库） |

## 📁 项目结构

```
miniprogram-1/
├── cloudfunctions/          # 云函数
│   ├── login/               # 微信登录，获取 openid
│   ├── getData/             # 拉取云端礼簿与往来记录
│   └── saveData/            # 全量保存到云端（按 openid 隔离）
├── config/                  # Taro 构建配置（dev / prod）
├── src/
│   ├── assets/              # 静态资源（tabBar 图标等）
│   ├── components/          # 通用组件
│   ├── config/              # 云环境配置（CLOUD_ENV_ID）
│   ├── data/                # 示例数据 / H5 端 mock
│   ├── pages/
│   │   ├── index/           # 礼簿首页（tabBar）
│   │   ├── records/         # 往来记录（tabBar）
│   │   ├── profile/         # 我的：统计、通胀折算、数据管理（tabBar）
│   │   ├── ledger/create/   # 创建 / 编辑礼簿
│   │   ├── record/create/   # 记录一笔往来
│   │   └── person/detail/   # 某个人的往来汇总
│   ├── services/            # 云函数调用封装
│   ├── store/               # Zustand 全局状态（礼簿 / 记录 / 登录）
│   ├── types/               # 类型定义
│   └── utils/               # 工具函数（格式化、通胀折算、Excel 导出）
├── project.config.json      # 微信开发者工具工程配置
└── README.md
```

## 🚀 快速开始

### 环境要求

- Node.js ≥ 18
- 微信开发者工具
- 已开通微信云开发环境（如需云端同步功能）

### 安装与运行

```bash
# 安装依赖
npm install

# 微信小程序开发模式（监听文件变化）
npm run dev:weapp
```

编译产物输出到 `miniprogram/` 目录，用微信开发者工具导入该目录即可预览。

> H5 端可运行 `npm run dev:h5`，云函数调用会自动降级为本地 mock，便于在浏览器中调试界面。

### 构建

```bash
npm run build:weapp   # 构建微信小程序
```

## ☁️ 云开发配置（可选）

纯本地使用无需配置。如需启用云端同步：

1. 在 [云开发控制台](https://tcb.cloud.tencent.com/) 创建环境，开启 pgdoc 文档数据库。
2. 创建集合 `ledgers` 和 `gift_records`。
3. 部署 `cloudfunctions/` 下的 `login`、`getData`、`saveData` 三个云函数。
4. 在「环境管理 → 小程序认证」中将小程序 AppID 关联到该环境。
5. 将环境 ID 填入 `src/config/cloud.ts` 的 `CLOUD_ENV_ID`。

云函数内按 `_openid` 过滤数据，不同用户的数据互相隔离。

## 💾 数据说明

- 首次打开无本地缓存时保持空白，不自动写入示例数据；可在「我的 → 恢复示例数据」手动载入演示数据。
- 所有数据默认存储在本机（`Taro.setStorageSync`），清除缓存或更换设备可能丢失，重要记录建议随时导出备份。

## 📌 版本历史

| 版本 | 说明 |
| --- | --- |
| v1.0.0 | 纯本地存储版：礼簿、往来记录、购买力折算、数据导出 |
| v1.1.0 | 接入微信云开发，支持登录后云端同步防丢失 |
| v1.2.0 | 新增 Excel 表格导出与「关于」面板 |

## 👥 开发者

- Trae AI
- 麻昌生

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
