# 随手记网站 · 数据库脚本记录

姓名：【张瀚文】 | 学号：【24002120120】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash

数据库：MySQL 8.0　　库名：`zhw_suishouji`　　字符集：`utf8mb4`

本文件按**执行顺序**记录建库、建表、索引与测试数据插入的全部 SQL，仅凭本文件即可在新机器上完整重建数据库。

重建方式（任选其一）：

```bash
# 方式一：命令行导入
mysql -u 用户名 -p < backend/sql/zhw_schema.sql

# 方式二：进入 mysql 客户端后 source
source backend/sql/zhw_schema.sql;
```

各表测试数据条数：zhw_user 10 条、zhw_category 16 条、zhw_record 48 条、zhw_budget 9 条、zhw_favorite 8 条。

---

## 1. 建库（执行时间：2026-12-04）

```sql
CREATE DATABASE IF NOT EXISTS zhw_suishouji DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE zhw_suishouji;
```

## 2. 清理旧表（按外键依赖顺序）

```sql
DROP TABLE IF EXISTS zhw_favorite;
DROP TABLE IF EXISTS zhw_budget;
DROP TABLE IF EXISTS zhw_record;
DROP TABLE IF EXISTS zhw_category;
DROP TABLE IF EXISTS zhw_user;
```

## 3. 用户表 zhw_user（建表 + 10 条测试数据）

```sql
CREATE TABLE zhw_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  password VARCHAR(128) NOT NULL COMMENT '密码（sha256 加盐）',
  salt VARCHAR(32) NOT NULL DEFAULT 'zhw2026' COMMENT '密码盐值',
  nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  role TINYINT NOT NULL DEFAULT 0 COMMENT '角色：0普通用户 1管理员',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhw_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随手记用户表';

INSERT INTO zhw_user (id, username, password, salt, nickname, email, phone, role, status, created_at) VALUES
(1, 'admin', 'f116eb1fb7a2b554eb0494ee8533f4f2a1d176dc165198de3485fb3010d7205d', 'zhw2026', '系统管理员', 'admin@zhw.com', '13800000001', 1, 1, DATE_SUB(NOW(), INTERVAL 120 DAY)),
(2, 'zhw_zhanghanwen', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '张瀚文', 'zhanghanwen@zhw.com', '13800000002', 0, 1, DATE_SUB(NOW(), INTERVAL 96 DAY)),
(3, 'zhw_xiaoyu', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '于小鱼', 'xiaoyu@zhw.com', '13800000003', 0, 1, DATE_SUB(NOW(), INTERVAL 88 DAY)),
(4, 'zhw_linfeng', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '林峰', 'linfeng@zhw.com', '13800000004', 0, 1, DATE_SUB(NOW(), INTERVAL 75 DAY)),
(5, 'zhw_wangyue', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '王悦', 'wangyue@zhw.com', '13800000005', 0, 1, DATE_SUB(NOW(), INTERVAL 60 DAY)),
(6, 'zhw_chensiyuan', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '陈思远', 'chensiyuan@zhw.com', '13800000006', 0, 1, DATE_SUB(NOW(), INTERVAL 45 DAY)),
(7, 'zhw_zhaomin', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '赵敏', 'zhaomin@zhw.com', '13800000007', 0, 1, DATE_SUB(NOW(), INTERVAL 32 DAY)),
(8, 'zhw_liuyang', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '刘洋', 'liuyang@zhw.com', '13800000008', 0, 0, DATE_SUB(NOW(), INTERVAL 20 DAY)),
(9, 'zhw_zhouyutong', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '周雨桐', 'zhouyutong@zhw.com', '13800000009', 0, 1, DATE_SUB(NOW(), INTERVAL 12 DAY)),
(10, 'zhw_sunhaoran', '9b105e6f37b88feafb70669aee0b9694c0e16c6d49ee1bcbfdec6149d3b7655e', 'zhw2026', '孙浩然', 'sunhaoran@zhw.com', '13800000010', 0, 1, DATE_SUB(NOW(), INTERVAL 5 DAY));
```

说明：密码字段存储 `sha256(明文密码 + salt)` 的结果，salt 固定为 `zhw2026`。
常见账号明文密码（测试用）：`admin` → `admin123`；`zhw_zhanghanwen` 等普通账号 → `123456`。

## 4. 分类表 zhw_category（建表 + 16 条测试数据）

```sql
CREATE TABLE zhw_category (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  name VARCHAR(30) NOT NULL COMMENT '分类名称',
  icon VARCHAR(50) NOT NULL DEFAULT '' COMMENT '图标标识',
  color VARCHAR(20) NOT NULL DEFAULT '#ff7a2f' COMMENT '主题色',
  type TINYINT NOT NULL DEFAULT 1 COMMENT '类型：1支出 2收入',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 0停用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_zhw_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随手记账单分类表';

INSERT INTO zhw_category (id, name, icon, color, type, sort, status) VALUES
(1, '餐饮美食', 'canyin', '#ff7a2f', 1, 1, 1),
(2, '交通出行', 'jiaotong', '#3d8bfd', 1, 2, 1),
(3, '购物消费', 'gouwu', '#a45cf5', 1, 3, 1),
(4, '居家生活', 'jujia', '#14b8a6', 1, 4, 1),
(5, '医疗健康', 'yiliao', '#ef4444', 1, 5, 1),
(6, '学习提升', 'xuexi', '#6366f1', 1, 6, 1),
(7, '休闲娱乐', 'yule', '#f59e0b', 1, 7, 1),
(8, '人情往来', 'renqing', '#ec4899', 1, 8, 1),
(9, '通讯网络', 'tongxun', '#06b6d4', 1, 9, 1),
(10, '住房物业', 'zhufang', '#8b5cf6', 1, 10, 1),
(11, '旅行度假', 'lvxing', '#22c55e', 1, 11, 1),
(12, '运动健身', 'yundong', '#0ea5e9', 1, 12, 1),
(13, '工资收入', 'gongzi', '#16a34a', 2, 13, 1),
(14, '兼职收入', 'jianzhi', '#0d9488', 2, 14, 1),
(15, '理财收益', 'licai', '#ca8a04', 2, 15, 1),
(16, '红包礼金', 'hongbao', '#db2777', 2, 16, 1);
```

## 5. 账目表 zhw_record（建表 + 48 条测试数据）

```sql
CREATE TABLE zhw_record (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '账目主键',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  type TINYINT NOT NULL DEFAULT 1 COMMENT '类型：1支出 2收入',
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '金额',
  title VARCHAR(100) NOT NULL DEFAULT '' COMMENT '账目名称',
  remark VARCHAR(255) NOT NULL DEFAULT '' COMMENT '备注',
  account VARCHAR(30) NOT NULL DEFAULT '现金' COMMENT '账户',
  tags VARCHAR(100) NOT NULL DEFAULT '' COMMENT '标签，逗号分隔',
  record_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记账时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_zhw_user (user_id),
  KEY idx_zhw_category (category_id),
  KEY idx_zhw_date (record_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随手记账目表';

INSERT INTO zhw_record (id, user_id, category_id, type, amount, title, remark, account, tags, record_date) VALUES
(1, 2, 1, 1, 26.00, '食堂午餐', '学苑食堂二楼，番茄牛腩饭', '校园卡', '工作餐', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(2, 2, 2, 1, 6.00, '地铁通勤', '软件园站到学校站', '交通卡', '通勤', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 2, 3, 1, 189.00, '运动鞋', '换季打折买入的跑步鞋', '支付宝', '服饰', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 2, 1, 1, 42.50, '外卖晚餐', '食堂关门后点的黄焖鸡米饭', '微信', '外卖', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 2, 6, 1, 128.00, '专业书籍', '《JavaScript高级程序设计》', '微信', '学习', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(6, 2, 7, 1, 68.00, '电影票', '周末和朋友看贺岁片', '微信', '娱乐', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(7, 2, 13, 2, 3200.00, '实习工资', '十一月实习薪资到账', '银行卡', '工资', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(8, 2, 4, 1, 35.80, '日用品采购', '纸巾、洗衣液、牙膏', '支付宝', '日用', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(9, 2, 9, 1, 50.00, '手机话费充值', '月度套餐续费', '微信', '通讯', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(10, 2, 1, 1, 18.00, '早餐', '包子豆浆加鸡蛋', '现金', '早餐', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(11, 2, 2, 1, 12.00, '共享单车月卡', '通勤骑行', '微信', '通勤', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(12, 2, 14, 2, 400.00, '兼职设计收入', '帮社团做的海报设计', '支付宝', '兼职', DATE_SUB(NOW(), INTERVAL 26 HOUR)),
(13, 3, 1, 1, 88.00, '朋友聚餐', '火锅四人餐 AA', '微信', '聚餐', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(14, 3, 3, 1, 259.00, '冬季外套', '商场活动价购入', '支付宝', '服饰', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(15, 3, 11, 1, 1280.00, '短途旅行', '大连到丹东往返车票与住宿', '银行卡', '旅行', DATE_SUB(NOW(), INTERVAL 9 DAY)),
(16, 3, 13, 2, 4500.00, '月度工资', '十一月工资发放', '银行卡', '工资', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(17, 4, 2, 1, 32.00, '打车费', '赶早课打的车', '支付宝', '打车', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(18, 4, 1, 1, 23.00, '午餐盖饭', '校外小馆', '现金', '工作餐', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(19, 4, 12, 1, 199.00, '健身房月卡', '校园健身房续费', '微信', '运动', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(20, 4, 13, 2, 3800.00, '工资到账', '十一月工资', '银行卡', '工资', DATE_SUB(NOW(), INTERVAL 11 DAY)),
(21, 5, 4, 1, 128.60, '超市采购', '周末囤零食和水果', '支付宝', '日用', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(22, 5, 5, 1, 76.00, '感冒药', '药店买药', '微信', '医疗', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(23, 5, 8, 1, 200.00, '同学生日红包', '室友生日礼金', '微信', '人情', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(24, 5, 15, 2, 156.30, '基金收益', '货币基金月度收益', '银行卡', '理财', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(25, 6, 1, 1, 15.00, '早餐面包', '便利店组合早餐', '支付宝', '早餐', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(26, 6, 3, 1, 599.00, '蓝牙耳机', '降噪耳机换新', '京东白条', '数码', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(27, 6, 10, 1, 1200.00, '房租', '校外合租房月租', '银行卡', '住房', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(28, 6, 13, 2, 5200.00, '项目奖金', '十一月项目奖金', '银行卡', '奖金', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(29, 7, 1, 1, 65.00, '夜宵烧烤', '和室友一起吃的夜宵', '微信', '夜宵', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(30, 7, 6, 1, 360.00, '英语网课', '四级冲刺课程', '支付宝', '学习', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(31, 7, 4, 1, 46.80, '洗衣液与纸巾', '宿舍日用品补充', '微信', '日用', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(32, 7, 16, 2, 288.00, '生日红包', '家人发的生日红包', '微信', '红包', DATE_SUB(NOW(), INTERVAL 9 DAY)),
(33, 8, 7, 1, 128.00, '剧本杀', '周末剧本杀一次', '微信', '娱乐', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(34, 8, 3, 1, 329.00, '键盘', '机械键盘入手', '支付宝', '数码', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(35, 8, 2, 1, 15.00, '公交充值', '公交卡充值', '交通卡', '通勤', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(36, 8, 13, 2, 3000.00, '实习补贴', '实习补贴发放', '银行卡', '工资', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(37, 9, 1, 1, 32.00, '午餐米线', '学校北门米线', '现金', '工作餐', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(38, 9, 11, 1, 560.00, '周边游', '周末去金石滩', '微信', '旅行', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(39, 9, 8, 1, 500.00, '同学婚礼礼金', '大学同学结婚随礼', '银行卡', '人情', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(40, 9, 14, 2, 800.00, '家教收入', '周末家教四课时', '支付宝', '兼职', DATE_SUB(NOW(), INTERVAL 11 DAY)),
(41, 10, 12, 1, 89.00, '游泳馆门票', '周末游泳', '微信', '运动', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(42, 10, 1, 1, 55.00, '自助小火锅', '宿舍聚餐', '微信', '聚餐', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(43, 10, 9, 1, 30.00, '流量包', '临时加购流量', '支付宝', '通讯', DATE_SUB(NOW(), INTERVAL 6 DAY)),
(44, 10, 16, 2, 1000.00, '压岁钱', '提前收到的压岁红包', '微信', '红包', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(45, 2, 1, 1, 9.90, '奶茶', '下午茶一杯', '微信', '饮品', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(46, 2, 2, 1, 3.00, '公交', '短途公交', '交通卡', '通勤', DATE_SUB(NOW(), INTERVAL 8 HOUR)),
(47, 5, 1, 1, 36.00, '晚餐沙拉', '轻食晚餐', '支付宝', '工作餐', DATE_SUB(NOW(), INTERVAL 30 HOUR)),
(48, 2, 4, 1, 88.00, '洗衣液', '囤了三瓶洗衣液', '支付宝', '日用', DATE_SUB(NOW(), INTERVAL 12 HOUR));
```

说明：`record_date` 使用 `DATE_SUB(NOW(), INTERVAL n DAY/HOUR)` 生成相对当前时间的测试数据，保证首页"今天/本周/本月"统计与近 30 天趋势图始终有数据。

## 6. 预算表 zhw_budget（建表 + 9 条测试数据）

```sql
CREATE TABLE zhw_budget (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '预算主键',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  month VARCHAR(7) NOT NULL COMMENT '预算月份 yyyy-MM',
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '预算金额',
  remark VARCHAR(255) NOT NULL DEFAULT '' COMMENT '备注',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhw_user_month (user_id, month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随手记月度预算表';

INSERT INTO zhw_budget (id, user_id, month, amount, remark) VALUES
(1, 2, DATE_FORMAT(CURDATE(), '%Y-%m'), 3000.00, '在校生活月度总预算'),
(2, 3, DATE_FORMAT(CURDATE(), '%Y-%m'), 4500.00, '含房租的月度预算'),
(3, 4, DATE_FORMAT(CURDATE(), '%Y-%m'), 3500.00, '控制外卖支出'),
(4, 5, DATE_FORMAT(CURDATE(), '%Y-%m'), 2800.00, '储蓄优先'),
(5, 6, DATE_FORMAT(CURDATE(), '%Y-%m'), 5000.00, '含房租水电'),
(6, 7, DATE_FORMAT(CURDATE(), '%Y-%m'), 2600.00, '备考期精简开支'),
(7, 8, DATE_FORMAT(CURDATE(), '%Y-%m'), 3200.00, '实习期预算'),
(8, 9, DATE_FORMAT(CURDATE(), '%Y-%m'), 4000.00, '旅行专项预算'),
(9, 10, DATE_FORMAT(CURDATE(), '%Y-%m'), 2500.00, '日常开销预算');
```

## 7. 收藏表 zhw_favorite（建表 + 8 条测试数据）

```sql
CREATE TABLE zhw_favorite (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  record_id INT UNSIGNED NOT NULL COMMENT '收藏的账目',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_zhw_user_record (user_id, record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随手记账目收藏表';

INSERT INTO zhw_favorite (user_id, record_id, created_at) VALUES
(2, 3, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 7, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 15, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(3, 13, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 16, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(4, 19, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 24, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(6, 26, DATE_SUB(NOW(), INTERVAL 3 DAY));
```

## 8. 重建结果自检（执行时间：2026-12-04）

```sql
USE zhw_suishouji;
SELECT 'zhw_user' AS table_name, COUNT(*) AS total FROM zhw_user
UNION ALL SELECT 'zhw_category', COUNT(*) FROM zhw_category
UNION ALL SELECT 'zhw_record', COUNT(*) FROM zhw_record
UNION ALL SELECT 'zhw_budget', COUNT(*) FROM zhw_budget
UNION ALL SELECT 'zhw_favorite', COUNT(*) FROM zhw_favorite;
```

预期结果：`zhw_user 10 / zhw_category 16 / zhw_record 48 / zhw_budget 9 / zhw_favorite 8`。
