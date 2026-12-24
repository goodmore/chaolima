# 超离马 · 面试体感墙

> **公司面完你，你来面它。**
> 一个记录真实公司面试体感的匿名社区：面试官什么态度、流程拖多久、JD 和薪资差多少、有没有回音——把真实体感记下来，你的三分钟，是下一个人的避雷针。

在线体验（手机 / 电脑 / 平板均可访问）：**https://interview-vibe.app.workbuddy.host/?sharecode=OOVRXRI77R**

<img src="assets/poster-chaolima-3x4.png" width="340" alt="超离马 · 面试体感墙 宣传海报" />

## 功能特性

| 模块 | 说明 |
|---|---|
| **体感墙（首页）** | VIBE INDEX 体感温度计（综合分、档位、快逃占比、高频雷点、最雷 / 最香公司）、实时滚动播报、横向滚动卡片流；按公司 / 岗位 / 部门 / 雷点搜索，按最新 / 最雷 / 最香 / 最多有用排序，标签筛选，**按发布日期检索**（近 7 / 30 / 90 天 + 自定义起止日期） |
| **写条体感** | 1–10 体感分滑杆 + 5 个分项（尊重度 / 效率 / 专业度 / 真诚度 / 反馈）；预设雷点 / 好评标签 + 自定义标签；**公司库 / 岗位库 / 部门面板**一键点选，自动带出行业与城市；**匿名或署名**自选；**最多 3 张现场图**（自动压缩、点击放大）；右侧实时预览卡片 |
| **红黑榜** | 黑榜 / 红榜 TOP 6（可按城市筛选）+ 5 个由真实评分算出的单项奖：最不尊重人、最会画饼、最拖沓、最专业面试官、反馈最及时 |
| **公司库** | 376 家市面常见公司、22 个行业分栏，支持搜索公司 / 行业 / 城市；「已有体感」与「待解锁」分区，点未解锁公司直接去写第一条 |
| **岗位库** | 15 个细分栏、145 个岗位（技术研发 / 算法 AI / 产品 / 设计 / 数据 / 运营 / 游戏 / 市场销售 / 金融 / 职能 / 教育内容 / 供应链制造 / 咨询 / 管培） |
| **公司详情** | 综合分、分项条形、高频标签云、面试部门聚合、分数分布直方图、全部评价（多种排序）、同行业其他公司 |
| **体验反馈** | 右下角悬浮入口 + 页脚入口，弹窗提交（体验建议 / Bug / 新功能 / 其他 + 选填联系方式），写入独立 `feedbacks` 表，前台不可读 |
| **防刷评** | 蜜罐字段、最短填写时长、同浏览器 10 分钟冷却 + 每日 3 条上限、正文 ≥ 10 字、数据库对评价内容做唯一索引拦截重复内容、图片数量 / 类型 / 大小限制 |
| **弱网兜底** | 云端不可用时自动进入离线模式并显示提示，本机发布内容存 localStorage，不会白屏 |

## 界面截图

| 体感墙首页 | 公司库 | 写评价（公司库面板） |
|---|---|---|
| ![home](assets/screenshots/home.png) | ![companies](assets/screenshots/companies.png) | ![write](assets/screenshots/write.png) |

## 技术架构

- **前端**：单文件静态页面 `index.html`（原生 JavaScript + CSS，零框架、无打包步骤），Hash 路由 SPA，移动端底部导航 + 响应式布局。
- **云 SDK 本地内联**：`@tencent-ai/workbuddy-cloud-sdk`（MIT）已放进 `src/vendor/` 并由构建脚本内联进页面，不依赖外部 CDN——避免部分网络下 jsdelivr 无法访问时被误判为“云端掉线”。
- **数据层**：[WorkBuddy 云服务](https://www.workbuddy.cn) 的托管 PostgreSQL（PostgREST 风格 SDK，行级安全 RLS 控制匿名读写）。无登录体系，匿名投稿与投票。
- **构建**：`src/` 下源码由一个 30 行的 Node 脚本内联进 `index.html`（`node scripts/build.mjs`），方便直接静态托管。
- **离线降级**：启动时拉取云端数据失败会自动切换离线模式（本机 localStorage 存储，仅作兜底）。
- **物料**：海报、宣传片均为脚本生成（AI 插画 + PIL 排版 + ffmpeg 合成 + numpy 合成配乐），见 `scripts/`。

## 目录结构

```
.
├── index.html                 # 构建产物：单文件网站（可直接静态托管）
├── src/
│   ├── app.js                 # 应用逻辑（路由、渲染、表单、面板、防刷、反馈…）
│   ├── styles.css             # 全部样式（深色编辑器风格 + 柠檬绿强调色）
│   ├── libraries.js           # 公司库（376 家 / 22 行业）与岗位库（145 个 / 15 栏）
│   ├── index.template.html    # 页面模板
│   └── vendor/                # 内联进页面的云服务 SDK（MIT）及其 LICENSE
├── scripts/
│   ├── build.mjs              # 把 src/（含 vendor SDK）内联构建成 index.html
│   ├── make_poster.py         # 生成宣传海报（3:4 / 9:16）
│   ├── make_video_assets.py   # 生成宣传片画面卡（开场 / 字幕 / 产品 / 功能 / 结尾）
│   ├── make_music.py          # numpy 合成 25s 配乐（96 BPM）
│   └── build_video.py         # ffmpeg 合成 25s 竖屏宣传片
└── assets/
    ├── poster-chaolima-3x4.png / poster-chaolima-9x16.png
    ├── promo-chaolima.mp4     # 25s 竖屏宣传片（1080×1920）
    ├── screenshots/           # README 截图
    └── gen/                   # 物料生成中间素材（插画底图、AI 镜头、卡片图、配乐等）
```

## 数据库结构

三张表，均在 WorkBuddy 云服务中创建并开启 RLS：

```sql
-- 评价（公开读 + 任何人可插入；无 update / delete 策略，发出即不可改删）
CREATE TABLE reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL DEFAULT '',
  interview_month TEXT NOT NULL DEFAULT '',
  result TEXT NOT NULL DEFAULT 'pending',          -- offer / reject / ghost / pending / unknown
  score NUMERIC(3,1) NOT NULL,                    -- 1.0 ~ 10.0
  attitude SMALLINT NOT NULL DEFAULT 3,           -- 5 个分项：尊重度 / 效率 / 专业度 / 真诚度 / 反馈
  efficiency SMALLINT NOT NULL DEFAULT 3,
  professionalism SMALLINT NOT NULL DEFAULT 3,
  sincerity SMALLINT NOT NULL DEFAULT 3,
  feedback SMALLINT NOT NULL DEFAULT 3,
  tags TEXT[] NOT NULL DEFAULT '{}',
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,                           -- 10 ~ 3000 字
  author_name TEXT NOT NULL DEFAULT '',           -- 空 = 匿名；非空 = 署名
  images TEXT[] NOT NULL DEFAULT '{}',            -- 最多 3 张，压缩后的 data URL
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- 防重复刷评：同一内容只能出现一次
CREATE UNIQUE INDEX reviews_content_uniq ON reviews (md5(lower(btrim(content))));

-- 「有用」投票（仅追加）
CREATE TABLE review_votes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  review_id BIGINT NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 体验反馈（仅 INSERT 策略给 anon / authenticated，前台不可读，只有站长在后台查看）
CREATE TABLE feedbacks (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'other',             -- idea / bug / feature / other
  page TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

> 说明：未接入登录体系，所以图片压缩后随评价存进数据库（data URL），不依赖对象存储；量级变大后可迁移到对象存储 + 登录。

## 本地运行与构建

```bash
# 1) 直接打开（离线模式：不连云端，数据只存本机浏览器，用于本地预览）
open index.html

# 2) 修改 src/ 后重新生成 index.html
node scripts/build.mjs

# 3) 重新生成宣传物料（需要 Pillow / qrcode / numpy / imageio-ffmpeg）
python3 scripts/make_poster.py
python3 scripts/make_video_assets.py && python3 scripts/make_music.py && python3 scripts/build_video.py
```

### 接入自己的云服务

`src/app.js` 顶部的 `PUBLIC_CONFIG` 保存云服务 `publicConfig`（endpoint / publishableKey 等）。部署自己的实例时，在 WorkBuddy 云服务中开通环境、按上面的 SQL 建表与 RLS 策略，再替换这三个值并重新 `node scripts/build.mjs` 即可。

> 注意：云数据库数据面会校验请求来源域名（Origin），所以线上版本请通过 WorkBuddy 的发布能力托管；直接丢到 GitHub Pages 等其它域名时，页面会因跨域被拒而进入离线模式（仍可浏览空壳与写本机数据）。

## 宣传物料

- 海报：`assets/poster-chaolima-3x4.png`（1080×1440，朋友圈 / 小红书 / 群聊）、`assets/poster-chaolima-9x16.png`（1080×1920，故事 / 短视频封面），二维码已可扫。
- 宣传片：`assets/promo-chaolima.mp4`（25 秒，1080×1920，30fps，原创配乐）。

## 声明

- 所有推荐、所有评价都是 AI 个性化生成，不相信的人请不要相信。
- 所有评价由用户投稿，仅代表投稿者个人体验，不构成求职建议；请勿在评价与图片中填写真实姓名、电话等隐私信息。
- 公司库仅收录公司名称、行业与城市信息，不代表任何评价倾向。
