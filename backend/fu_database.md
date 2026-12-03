<!--
姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库变更记录（fu_database.md）

> 按执行顺序追加，禁止覆盖已有内容。仅凭本文件即可在新机器上完整重建数据库。
> 数据库：`fu_nature_ecology`，字符集 `utf8mb4`，所有表名与字段名以 `fu_` 开头。

---

## 2026-11-30 初始化数据库与全部数据表

### 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS fu_nature_ecology
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE fu_nature_ecology;
```

### 2. 创建生态分类表 fu_categories

```sql
DROP TABLE IF EXISTS fu_comments;
DROP TABLE IF EXISTS fu_articles;
DROP TABLE IF EXISTS fu_species;
DROP TABLE IF EXISTS fu_categories;
DROP TABLE IF EXISTS fu_users;

CREATE TABLE fu_categories (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  fu_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  fu_code VARCHAR(50) NOT NULL COMMENT '分类英文标识',
  fu_icon VARCHAR(50) NOT NULL DEFAULT '' COMMENT '图标标识',
  fu_description VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类简介',
  fu_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_categories_code (fu_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='生态分类表';
```

### 3. 创建用户表 fu_users

```sql
CREATE TABLE fu_users (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  fu_username VARCHAR(50) NOT NULL COMMENT '登录账号',
  fu_password VARCHAR(100) NOT NULL COMMENT '登录密码',
  fu_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  fu_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  fu_role VARCHAR(20) NOT NULL DEFAULT 'visitor' COMMENT '角色：admin/editor/visitor',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_users_username (fu_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

### 4. 创建物种科普表 fu_species

```sql
CREATE TABLE fu_species (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '物种主键',
  fu_name VARCHAR(50) NOT NULL COMMENT '物种中文名',
  fu_scientific_name VARCHAR(100) NOT NULL COMMENT '拉丁学名',
  fu_category_id INT UNSIGNED NOT NULL COMMENT '所属生态分类',
  fu_habitat VARCHAR(255) NOT NULL DEFAULT '' COMMENT '栖息地分布',
  fu_protection_level VARCHAR(50) NOT NULL DEFAULT '' COMMENT '保护级别',
  fu_intro TEXT COMMENT '科普介绍',
  fu_image VARCHAR(255) NOT NULL DEFAULT '' COMMENT '配图地址',
  fu_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_species_category (fu_category_id),
  CONSTRAINT fk_fu_species_category FOREIGN KEY (fu_category_id) REFERENCES fu_categories (fu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物种科普表';
```

### 5. 创建科普文章表 fu_articles

```sql
CREATE TABLE fu_articles (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章主键',
  fu_title VARCHAR(120) NOT NULL COMMENT '文章标题',
  fu_author_id INT UNSIGNED NOT NULL COMMENT '作者用户编号',
  fu_category_id INT UNSIGNED NOT NULL COMMENT '所属生态分类',
  fu_summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '文章摘要',
  fu_content TEXT COMMENT '文章正文',
  fu_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图地址',
  fu_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
  fu_published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_articles_author (fu_author_id),
  KEY idx_fu_articles_category (fu_category_id),
  CONSTRAINT fk_fu_articles_author FOREIGN KEY (fu_author_id) REFERENCES fu_users (fu_id),
  CONSTRAINT fk_fu_articles_category FOREIGN KEY (fu_category_id) REFERENCES fu_categories (fu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科普文章表';
```

### 6. 创建评论表 fu_comments

```sql
CREATE TABLE fu_comments (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  fu_article_id INT UNSIGNED NOT NULL COMMENT '所属文章编号',
  fu_user_id INT UNSIGNED NOT NULL COMMENT '评论用户编号',
  fu_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  fu_like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_comments_article (fu_article_id),
  KEY idx_fu_comments_user (fu_user_id),
  CONSTRAINT fk_fu_comments_article FOREIGN KEY (fu_article_id) REFERENCES fu_articles (fu_id) ON DELETE CASCADE,
  CONSTRAINT fk_fu_comments_user FOREIGN KEY (fu_user_id) REFERENCES fu_users (fu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文章评论表';
```

### 7. 插入用户测试数据（8 条）

```sql
INSERT INTO fu_users (fu_username, fu_password, fu_nickname, fu_avatar, fu_role) VALUES
('admin', '123456', '傅若涵', '', 'admin'),
('linxi', '123456', '林溪', '', 'editor'),
('shanye', '123456', '山野领队', '', 'editor'),
('qingfeng', '123456', '清风', '', 'visitor'),
('yueguang', '123456', '月光下的鹿', '', 'visitor'),
('yanzi', '123456', '燕子', '', 'visitor'),
('shuimu', '123456', '水木', '', 'visitor'),
('xingchen', '123456', '星尘', '', 'visitor');
```

### 8. 插入生态分类测试数据（8 条）

```sql
INSERT INTO fu_categories (fu_name, fu_code, fu_icon, fu_description, fu_sort) VALUES
('森林生态', 'fu_forest', 'tree', '以乔木为主体、结构复杂的陆地生态系统，是生物多样性最丰富的栖息地之一。', 1),
('湿地生态', 'fu_wetland', 'water', '常年或季节性积水的生态系统，被称为地球之肾，是水鸟重要的停歇地。', 2),
('草原生态', 'fu_grassland', 'grass', '以草本植物为主体的开阔生态系统，孕育了大量食草动物与猛禽。', 3),
('高山生态', 'fu_alpine', 'mountain', '分布在林线以上的高海拔区域，环境严酷却演化出独特的耐寒生命。', 4),
('水生生态', 'fu_aquatic', 'fish', '河流、湖泊与近海构成的水生态系统，是鱼类洄游与繁殖的关键场所。', 5),
('地质地貌', 'fu_geology', 'rock', '岩石、断层与风化作用共同塑造的地表形态，记录着地球的演化历史。', 6),
('气象气候', 'fu_climate', 'cloud', '云雾、降水与季风的变化规律，直接影响着生态系统的节律。', 7),
('昆虫世界', 'fu_insect', 'bug', '种类最多的动物类群，是森林传粉、分解与食物链中的关键一环。', 8);
```

### 9. 插入物种科普测试数据（8 条）

```sql
INSERT INTO fu_species (fu_name, fu_scientific_name, fu_category_id, fu_habitat, fu_protection_level, fu_intro, fu_image, fu_view_count) VALUES
('大熊猫', 'Ailuropoda melanoleuca', 1, '四川、陕西、甘肃海拔 1200-3400 米的竹林', '国家一级保护野生动物', '大熊猫是中国的特有物种，以竹子为主食，每天进食时间超过十小时。它们对栖息地的竹林结构高度依赖，是森林生态系统健康的指示物种。', '/images/fu_species_panda.jpg', 1863),
('丹顶鹤', 'Grus japonensis', 2, '黑龙江扎龙、江苏盐城等芦苇湿地', '国家一级保护野生动物', '丹顶鹤体态修长，头顶裸露的红色皮肤是它名字的由来。每年秋季它们沿东亚迁飞通道南下越冬，在浅水湿地中觅食鱼虾与水生植物根茎。', '/images/fu_species_crane.jpg', 1524),
('朱鹮', 'Nipponia nippon', 1, '陕西洋县及周边的稻田与河滩湿地', '国家一级保护野生动物', '朱鹮曾一度被认为野外灭绝，1981 年在洋县重新发现七只个体。经过四十余年的保护，种群逐步恢复，成为濒危物种保护的经典案例。', '/images/fu_species_ibis.jpg', 938),
('中华穿山甲', 'Manis pentadactyla', 1, '华南、西南丘陵地带的阔叶林与灌丛', '国家一级保护野生动物', '中华穿山甲全身覆盖角质鳞片，善于掘洞，主要以蚂蚁和白蚁为食。一只成年穿山甲每年可以保护数十亩森林免受白蚁侵害。', '/images/fu_species_pangolin.jpg', 762),
('珙桐', 'Davidia involucrata', 4, '湖北神农架、四川西部海拔 1500-2200 米的山地', '国家一级保护野生植物', '珙桐开花时两片白色苞片随风摆动，形似振翅的白鸽，被称为中国鸽子树。它是第三纪古热带植物的孑遗物种，对研究植物演化具有重要意义。', '/images/fu_species_dove.jpg', 615),
('银杏', 'Ginkgo biloba', 1, '浙江天目山等地残存的野生种群', '国家一级保护野生植物', '银杏是现存最古老的裸子植物之一，扇形叶片与二叉状叶脉在植物界独树一帜。秋季叶片转为金黄色，是城市与山野共同的季节信号。', '/images/fu_species_ginkgo.jpg', 1302),
('中华鲟', 'Acipenser sinensis', 5, '长江干流及近海，溯江洄游产卵', '国家一级保护野生动物', '中华鲟是大型溯河洄游鱼类，寿命可达数十年。它们在长江上游产卵，幼鱼顺流而下入海成长，成熟后再回到长江，是长江生态系统的旗舰物种。', '/images/fu_species_sturgeon.jpg', 1789),
('金斑喙凤蝶', 'Teinopalpus aureus', 8, '福建武夷山、广西大瑶山等常绿阔叶林', '国家一级保护野生动物', '金斑喙凤蝶是中国唯一的蝶类国家一级保护动物，翅面金绿色斑纹在阳光下极为醒目。它们对原生常绿阔叶林依赖度极高，被视为森林质量的标志。', '/images/fu_species_butterfly.jpg', 548);
```

### 10. 插入科普文章测试数据（8 条）

```sql
INSERT INTO fu_articles (fu_title, fu_author_id, fu_category_id, fu_summary, fu_content, fu_cover, fu_view_count, fu_published_at) VALUES
('走进秦岭：大熊猫栖息地的四季', 2, 1, '从春日的低海拔竹笋到冬日的雪地足迹，跟着巡护员的记录认识大熊猫的垂直迁移。',
'秦岭是南北气候的分界线，也是大熊猫分布的最北缘。海拔升高，竹林与阔叶林的配比随之改变，大熊猫会沿着山坡做垂直迁移。\n\n春季它们偏爱低海拔的巴山木竹，夏季上移到高海拔的秦岭箭竹。巡护员常说，看见被啃食的竹茬，就知道熊猫最近来过。\n\n观察大熊猫要遵守距离原则，不投喂、不喧哗、不使用闪光灯。把安静留给它们，也是把完整的栖息地留给未来。',
'/images/fu_species_panda.jpg', 1860, '2026-03-12 09:30:00'),
('湿地观鸟入门：从一副望远镜开始', 3, 2, '选择望远镜、练习对焦、记录物候，这篇入门指南帮你迈出观鸟的第一步。',
'观鸟的第一步不是找鸟，而是学会安静地等待。清晨与黄昏是鸟类活动的高峰，湿地边缘的芦苇丛往往最容易听到鸣叫。\n\n一副 8 倍双筒望远镜足够入门，先练习在树冠间快速对焦，再学习根据叫声判断方向。记录时间、地点、数量与天气，长期积累就是一份珍贵的物候档案。\n\n请穿着接近环境颜色的衣物，保持十米以上的距离，不播放鸟鸣引诱，不追逐拍摄育雏的个体。',
'/images/fu_species_crane.jpg', 1420, '2026-04-02 18:10:00'),
('夜观昆虫的正确打开方式', 2, 8, '头灯、红布与一本图鉴，夜里的森林比白天更热闹。',
'夜间的森林属于昆虫。头灯、红布与一本图鉴，是夜观最基础的三件装备，红光可以降低对夜行性昆虫的干扰。\n\n在树干与叶片背面寻找拟态高手，你会发现竹节虫像一段枯枝，尺蛾像一片卷叶。观察结束后请原路放回，不带走任何活体。\n\n灯诱只适合科研记录，普通爱好者更推荐用手电观察，避免长时间强光照射导致昆虫应激。',
'/images/fu_species_butterfly.jpg', 980, '2026-05-19 21:00:00'),
('高山流石滩上的生命奇迹', 3, 4, '在看似荒芜的碎石坡上，雪兔子与绿绒蒿把整个生长季压缩进短短两个月。',
'流石滩是高山地带由冻融风化形成的碎石坡，看似荒芜，却是雪兔子、绿绒蒿等植物的家园。\n\n为了抵御强风与低温，这里的植物大多矮小、密被绒毛，根系却异常发达。花期集中在短暂的夏季，几乎在一夜之间完成授粉。\n\n行走流石滩要沿现有路径，踩踏会破坏需要数十年才能形成的苔藓结皮。',
'/images/fu_species_dove.jpg', 760, '2026-06-08 10:20:00'),
('长江十年禁渔与中华鲟回家之路', 2, 5, '从葛洲坝截流到人工放流，一条大鱼的命运牵动着整条长江的生态。',
'中华鲟是长江里的大型洄游鱼类，出生于长江，成长于近海，成熟后再溯江而上寻找产卵场。\n\n葛洲坝截流后，传统产卵场消失，科研人员通过人工繁殖与放流延续种群。十年禁渔为长江赢得了休养生息的时间。\n\n在江边看到放流活动时，请保持距离，不擅自捕捉或投喂，遇到搁浅个体及时联系渔政部门。',
'/images/fu_species_sturgeon.jpg', 2310, '2026-07-15 08:45:00'),
('如何辨识身边的常见树种', 3, 1, '叶序、叶缘与树皮，三个步骤就能认出城市与山野里最常见的树。',
'辨识树木可以从叶、芽、皮三处入手。先看叶序是互生还是对生，再看叶缘有无锯齿，最后观察树皮的裂纹与剥落方式。\n\n银杏的扇形叶与二叉叶脉独一无二，鹅掌楸的叶形像一件小马褂，构树的叶背密生绒毛，摸起来像绒布。\n\n冬季落叶后依然可以辨识，靠的是芽的形状与枝条的气味。折断一小段枝条闻一闻，是柳是杨往往一清二楚。',
'/images/fu_species_ginkgo.jpg', 1180, '2026-08-21 16:00:00'),
('山野徒步的地质观察笔记', 3, 6, '岩层的颜色、倾角与粒度，藏着一条山路几亿年的故事。',
'一条山路往往就是一部地质教科书。岩层的颜色、倾角与颗粒大小，记录着沉积环境的变化。\n\n如果看到岩层突然倾斜甚至倒转，多半经历过构造运动。砾岩中的卵石说明这里曾经是河床，石灰岩中的溶洞则提示可溶性岩石的存在。\n\n采集标本前请确认是否位于保护区内，多数情况下拍照记录与手绘素描已经足够。',
'/images/fu_article_geology.jpg', 640, '2026-09-10 14:30:00'),
('看云识天气：山区的气象密码', 2, 7, '云底高度与云体形态的变化，是山区最及时的一手天气预报。',
'山区的天气变化快，云是最直接的信号。清晨山谷的层云往往在日出后抬升消散，说明当天大气稳定。\n\n如果云底迅速压低、云体向上猛烈发展，就要警惕午后雷阵雨。积雨云过境时常伴随短时大风，应尽快离开山脊与孤立大树。\n\n记录云量、风向与时间，再与当地天气预报比对，是训练观察力最有效的方法。',
'/images/fu_article_weather.jpg', 890, '2026-10-06 07:20:00');
```

### 11. 插入评论测试数据（10 条）

```sql
INSERT INTO fu_comments (fu_article_id, fu_user_id, fu_content, fu_like_count, fu_created_at) VALUES
(1, 4, '去年在秦岭也见过被啃过的竹茬，那种痕迹真的很好辨认。', 12, '2026-03-13 10:12:00'),
(1, 5, '文章里提到的垂直迁移，和我在唐家河看到的规律一致。', 8, '2026-03-14 09:05:00'),
(2, 6, '刚入手一副望远镜，按文中的方法练习对焦很有用。', 15, '2026-04-03 20:31:00'),
(2, 7, '建议补充一下雨天观鸟的注意事项。', 4, '2026-04-05 08:47:00'),
(3, 5, '红布这个细节太实用了，上次夜观被强光吓跑了好几只。', 9, '2026-05-20 22:18:00'),
(3, 8, '竹节虫真的很难发现，第一次看到时完全以为是枯枝。', 6, '2026-05-21 19:52:00'),
(5, 4, '在宜昌看过放流的直播，希望长江里的种群能慢慢恢复。', 21, '2026-07-16 11:40:00'),
(5, 6, '禁渔之后江边的鱼明显多了，变化很直观。', 11, '2026-07-18 15:26:00'),
(7, 7, '在太行山见过倒转的岩层，当时完全不知道怎么看。', 5, '2026-09-11 09:14:00'),
(8, 8, '山里云底压低真的要赶紧下撤，经验之谈。', 7, '2026-10-07 18:03:00');
```

### 12. 数据量校验

```sql
SELECT
  (SELECT COUNT(*) FROM fu_users) AS fu_users_total,
  (SELECT COUNT(*) FROM fu_categories) AS fu_categories_total,
  (SELECT COUNT(*) FROM fu_species) AS fu_species_total,
  (SELECT COUNT(*) FROM fu_articles) AS fu_articles_total,
  (SELECT COUNT(*) FROM fu_comments) AS fu_comments_total;
```

---

## 2026-12-03 重构为「地球观测站 / TERRA OBSERVATORY」：重建数据库 fu_terra_observatory

> 旧主题库 `fu_nature_ecology` 中的旧表先删除，新库为 `fu_terra_observatory`，字符集 `utf8mb4`，排序规则 `utf8mb4_unicode_ci`。
> 密码存储格式：`scrypt$<32 位 hex 盐>$<128 位 hex 哈希>`，由 Node `crypto.scryptSync(password, salt, 64)` 生成。

### 1. 删除旧主题库 fu_nature_ecology 中的旧表

```sql
DROP TABLE IF EXISTS fu_nature_ecology.fu_comments;

DROP TABLE IF EXISTS fu_nature_ecology.fu_favorites;

DROP TABLE IF EXISTS fu_nature_ecology.fu_articles;

DROP TABLE IF EXISTS fu_nature_ecology.fu_species;

DROP TABLE IF EXISTS fu_nature_ecology.fu_categories;

DROP TABLE IF EXISTS fu_nature_ecology.fu_users;

DROP TABLE IF EXISTS fu_nature_ecology.fu_tokens;
```

### 2. 创建数据库 fu_terra_observatory

```sql
CREATE DATABASE IF NOT EXISTS fu_terra_observatory DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fu_terra_observatory;
```

### 3. 重建前清理同名表（保证脚本可重复执行）

```sql
DROP TABLE IF EXISTS fu_comments;

DROP TABLE IF EXISTS fu_favorites;

DROP TABLE IF EXISTS fu_stories;

DROP TABLE IF EXISTS fu_images;

DROP TABLE IF EXISTS fu_tokens;

DROP TABLE IF EXISTS fu_categories;

DROP TABLE IF EXISTS fu_users;
```

### 4. 创建用户表 fu_users

```sql
CREATE TABLE fu_users (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  fu_username VARCHAR(32) NOT NULL COMMENT '登录账号',
  fu_password VARCHAR(255) NOT NULL COMMENT '密码（scrypt$盐$哈希）',
  fu_nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  fu_email VARCHAR(64) NOT NULL DEFAULT '' COMMENT '邮箱',
  fu_role ENUM('admin','user') NOT NULL DEFAULT 'user' COMMENT '角色',
  fu_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  fu_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 正常 0 禁用',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_users_username (fu_username),
  KEY idx_fu_users_role (fu_role),
  KEY idx_fu_users_status (fu_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

### 5. 创建令牌表 fu_tokens

```sql
CREATE TABLE fu_tokens (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '令牌主键',
  fu_user_id INT UNSIGNED NOT NULL COMMENT '所属用户',
  fu_token CHAR(64) NOT NULL COMMENT '令牌值',
  fu_expires_at DATETIME NOT NULL COMMENT '过期时间',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_tokens_token (fu_token),
  KEY idx_fu_tokens_user (fu_user_id),
  CONSTRAINT fk_fu_tokens_user FOREIGN KEY (fu_user_id) REFERENCES fu_users (fu_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='登录令牌表';
```

### 6. 创建分类表 fu_categories

```sql
CREATE TABLE fu_categories (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  fu_name VARCHAR(32) NOT NULL COMMENT '分类名称',
  fu_slug VARCHAR(32) NOT NULL COMMENT '英文标识',
  fu_description VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类简介',
  fu_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_categories_slug (fu_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='观测分类表';
```

### 7. 创建影像表 fu_images

```sql
CREATE TABLE fu_images (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '影像主键',
  fu_title VARCHAR(100) NOT NULL COMMENT '影像标题',
  fu_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  fu_satellite VARCHAR(64) NOT NULL DEFAULT '' COMMENT '卫星名称',
  fu_location VARCHAR(64) NOT NULL DEFAULT '' COMMENT '拍摄地点',
  fu_captured_at DATE DEFAULT NULL COMMENT '拍摄日期',
  fu_description TEXT COMMENT '影像描述',
  fu_image VARCHAR(255) NOT NULL DEFAULT '' COMMENT '图片地址',
  fu_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
  fu_ai_summary TEXT NULL COMMENT 'AI 摘要',
  fu_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 上架 0 下架',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  fu_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_images_category (fu_category_id),
  KEY idx_fu_images_status (fu_status),
  KEY idx_fu_images_view (fu_view_count),
  CONSTRAINT fk_fu_images_category FOREIGN KEY (fu_category_id) REFERENCES fu_categories (fu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='卫星影像表';
```

### 8. 创建文章表 fu_stories

```sql
CREATE TABLE fu_stories (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文章主键',
  fu_title VARCHAR(100) NOT NULL COMMENT '文章标题',
  fu_category_id INT UNSIGNED NOT NULL COMMENT '所属分类',
  fu_summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '摘要',
  fu_content MEDIUMTEXT COMMENT '正文',
  fu_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图地址',
  fu_author_id INT UNSIGNED NOT NULL COMMENT '作者用户编号',
  fu_published_at DATETIME DEFAULT NULL COMMENT '发布时间',
  fu_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览次数',
  fu_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1 发布 0 下架',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  fu_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_stories_category (fu_category_id),
  KEY idx_fu_stories_status (fu_status),
  KEY idx_fu_stories_view (fu_view_count),
  KEY idx_fu_stories_author (fu_author_id),
  CONSTRAINT fk_fu_stories_category FOREIGN KEY (fu_category_id) REFERENCES fu_categories (fu_id),
  CONSTRAINT fk_fu_stories_author FOREIGN KEY (fu_author_id) REFERENCES fu_users (fu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科普文章表';
```

### 9. 创建收藏表 fu_favorites

```sql
CREATE TABLE fu_favorites (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  fu_user_id INT UNSIGNED NOT NULL COMMENT '用户编号',
  fu_image_id INT UNSIGNED NOT NULL COMMENT '影像编号',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (fu_id),
  UNIQUE KEY uk_fu_favorites_user_image (fu_user_id, fu_image_id),
  KEY idx_fu_favorites_image (fu_image_id),
  CONSTRAINT fk_fu_favorites_user FOREIGN KEY (fu_user_id) REFERENCES fu_users (fu_id) ON DELETE CASCADE,
  CONSTRAINT fk_fu_favorites_image FOREIGN KEY (fu_image_id) REFERENCES fu_images (fu_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='影像收藏表';
```

### 10. 创建评论表 fu_comments

```sql
CREATE TABLE fu_comments (
  fu_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论主键',
  fu_target_type ENUM('image','story') NOT NULL COMMENT '评论对象类型',
  fu_target_id INT UNSIGNED NOT NULL COMMENT '评论对象编号',
  fu_user_id INT UNSIGNED NOT NULL COMMENT '评论用户编号',
  fu_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  fu_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (fu_id),
  KEY idx_fu_comments_target (fu_target_type, fu_target_id),
  KEY idx_fu_comments_user (fu_user_id),
  CONSTRAINT fk_fu_comments_user FOREIGN KEY (fu_user_id) REFERENCES fu_users (fu_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表';
```

### 11. 插入用户测试数据（8 条）

```sql
INSERT INTO fu_users (fu_username, fu_password, fu_nickname, fu_email, fu_role, fu_avatar, fu_status) VALUES
('fu_admin', 'scrypt$1896d1ffd5d5cd65d86fde3260fcf396$8516c751461cc174501e32f4166d2eae4607c23a5335e7c823c4f511f9fa50330b067e916635c940a6349e5ba6cf6d1d138e79671dc6aee61e686940f00eeb36', '傅若涵', 'fu_admin@terra-observatory.cn', 'admin', '', 1),
('fu_user01', 'scrypt$fad0ecc5b4932f915ac6698daf739789$f035c0e29bbc2f0de5c86c5214b1949f2ae28f8be79a2ea633419d8321b0eecc99dbbbc1a35f9bad5235a32e3423810e63114865ba65e3509258cdfbbc11c102', '星河观测者', 'fu_user01@terra-observatory.cn', 'user', '', 1),
('fu_user02', 'scrypt$0861f1052c825f2de2ab2162a743098e$969b8d8596939eff8953efe5906fa52f4d42fb1c4408c587f72450993ba8742dbce0ebc21fac7e402d9020a0732b511f79d2bf093a227bed1b5199ba12facfb2', '陈屿', 'fu_user02@terra-observatory.cn', 'user', '', 1),
('fu_user03', 'scrypt$b6caa76ce21a10ee3fab64d15af4ff69$c49f77e08352589680e0dc48d9ab7ab9571a5be75dc414bb6477a6134fb1f0e12fd250b1bee98b58edd3c2dc99c036985280589b6d2193212cde9623ea5ef96a', '林深见鹿', 'fu_user03@terra-observatory.cn', 'user', '', 1),
('fu_user04', 'scrypt$bbbb32abc46bce6b9d7d5d8deed2194b$76d38a36339a41d31701991cd70be3ca52f2ebb10390ead33ce08369851e7894d2e01abfdeba50ef3a489a9ac84a1a23db1172205554631c935a2947ed8fb5cc', '云上气象员', 'fu_user04@terra-observatory.cn', 'user', '', 1),
('fu_user05', 'scrypt$7143f53fa8a23eaa47b9e0663fc17995$7efa4988bc68eeea472a1faf0ca0e9c881a1aa73475cda99898b6d98d8a979c5ac52167b9ee64f9690016202c68f38a51bcb9f1e5011b7dde88a25ab2841c6f8', '极地旅人', 'fu_user05@terra-observatory.cn', 'user', '', 1),
('fu_user06', 'scrypt$007f2e0436e4ae6c2ab5deddebb59752$c5c4d6ff15c613fa5ab9f8203782217855dfdbd05153b62eca715dbb8c3c68fd96ec5d89ac24cbdf024c95bc88585748987679ef03eb739af1abdc4d275d9efb', '岩浆以外', 'fu_user06@terra-observatory.cn', 'user', '', 1),
('fu_user07', 'scrypt$ea47bcc15c1b7940c276e0d8541212f8$0d0bbcca388d7aad30d1d0a345e840dce59036b51466dd98eb6a5b4f2afca835ad7c1f641f993602b1f07240a31613fe8459984967091d12b03875965fa9c00a', '夜航船', 'fu_user07@terra-observatory.cn', 'user', '', 1);
```

### 12. 插入令牌测试数据（8 条）

```sql
INSERT INTO fu_tokens (fu_user_id, fu_token, fu_expires_at) VALUES
(1, 'cc7cdbe90fc77fc677e40f9014f7e91dddc5c548db17a6ca9de82fde3826eab7', '2027-12-31 23:59:59'),
(2, '7dda6da4bd72c1da9213925a74104cd43162cfbfee9efea8a352dee3469e667b', '2027-12-31 23:59:59'),
(3, '68f99e3e7ad3555b58a670d8723cf46ebf76baef966ac92fb364c48c5d2a9a78', '2027-12-31 23:59:59'),
(4, '5f42706746437d99501703e2fa22b7a8d0de249af2c223c2f931ac511f21805a', '2027-12-31 23:59:59'),
(5, '6a320f7d104774c02152f2cf0d28d6c333e987f75f126561565d4e3cd45b83d1', '2027-12-31 23:59:59'),
(6, 'd1016cb89e2483bc6df7441748c39bafff67bb7c4053905b6ed2258199d16ba2', '2027-12-31 23:59:59'),
(7, '22a659cd907e5ac7503df0b2dad1ade57d18a0f781165896e25d9d55cb989233', '2027-12-31 23:59:59'),
(8, '2f7129b92b8e4280b67df45aa7dcb81eeb007343a116fae4d360db396af2caaf', '2027-12-31 23:59:59');
```

### 13. 插入分类测试数据（8 条）

```sql
INSERT INTO fu_categories (fu_name, fu_slug, fu_description, fu_sort) VALUES
('地球全景', 'earth', '从轨道高度俯瞰整颗行星，记录云、陆、海的整体样貌。', 1),
('大气与气候', 'atmosphere', '气旋、云系与沙尘的演变，揭示大气环流与气候节律。', 2),
('野火监测', 'wildfire', '追踪火点、烟羽与过火区域，评估生态与经济影响。', 3),
('海洋与水体', 'ocean', '藻华、河口与近岸水体的颜色变化与物质输运。', 4),
('冰川与极地', 'ice', '冰盖、海冰与雪线的季节进退与长期趋势。', 5),
('火山与地质', 'volcano', '火山热异常、熔岩流与地质地貌的构造线索。', 6),
('城市与人类', 'city', '夜间灯光与建成区扩张，反映人口与经济活动。', 7),
('极光与夜空', 'aurora', '空间天气驱动的高层大气发光现象与观测方法。', 8);
```

### 14. 插入影像测试数据（12 条）

```sql
INSERT INTO fu_images (fu_title, fu_category_id, fu_satellite, fu_location, fu_captured_at, fu_description, fu_image, fu_view_count, fu_ai_summary, fu_status) VALUES
('地球全景：蓝色行星的完整圆盘', 1, 'Terra / MODIS', '近地轨道约 700 公里', '2025-06-21', '由极地轨道卫星在约 700 公里高度拍摄的地球完整圆盘，云层、海洋与大陆在同一画面中清晰可见。图中可见北非上空大范围沙尘输送，以及南大洋连续的旋涡状云带，是理解行星尺度大气环流的直观教材。', '/images/fu_img_earth_full.jpg', 4820, NULL, 1),
('飓风之眼：北大西洋的螺旋云系', 2, 'Aqua / MODIS', '北大西洋西部海域', '2025-09-18', '北大西洋上空成熟飓风的螺旋云系，风暴眼结构完整，眼墙附近云顶高耸。卫星可见光与红外通道显示，外围雨带已开始扫过加勒比海北部岛链，偏高海温为风暴持续增强提供了能量。', '/images/fu_img_hurricane.jpg', 3560, NULL, 1),
('野火烟羽：加州北部的火场边界', 3, 'Sentinel-2', '美国加利福尼亚州北部', '2025-08-12', '加州北部的山火在干燥季风推动下迅速蔓延，卫星影像中可见灰白色烟羽自火场向西南延伸数百公里，过火区域呈现深褐色焦痕。烟羽抬升进入对流层上部，对下游城市空气质量造成明显影响。', '/images/fu_img_wildfire.jpg', 2980, NULL, 1),
('冰川融水：格陵兰东南缘的蓝色湖泊', 5, 'Landsat 8', '格陵兰冰盖东南缘', '2025-07-30', '格陵兰冰盖东南缘的夏季景象，冰面融水汇聚成成片的蓝色湖泊，部分湖泊通过冰裂隙迅速排空。影像边缘可见冰川前缘崩解入海的浮冰群，这些过程直接影响全球海平面的长期变化。', '/images/fu_img_glacier.jpg', 2140, NULL, 1),
('海洋藻华：南太平洋的青绿丝带', 4, 'Aqua / MODIS', '南太平洋副热带环流边缘', '2025-11-05', '南太平洋副热带环流边缘的浮游植物藻华，呈现青绿与乳白交织的丝带状纹理。这些微小生物通过光合作用固定碳，是海洋食物链的基底，其分布变化也反映上层水体营养盐与洋流的季节调整。', '/images/fu_img_ocean.jpg', 1260, NULL, 1),
('火山裂隙：雷克雅内斯半岛熔岩流', 6, 'Sentinel-2', '冰岛雷克雅内斯半岛', '2025-04-09', '冰岛雷克雅内斯半岛的裂隙式喷发，熔岩沿低洼地形向东南方向流淌，冷却表面呈暗黑色，仍有高温区域在热红外影像中发亮。喷发伴随的火山气体在高空形成稀薄蓝灰色羽流，对航空活动构成潜在影响。', '/images/fu_img_volcano.jpg', 1890, NULL, 1),
('城市夜景：长三角连绵灯光带', 7, 'Suomi NPP / VIIRS', '中国长江三角洲城市群', '2026-01-15', '长三角城市群在无云夜晚的灯光分布，核心城区亮度最高，沿交通干线与河流向外辐射，形成连绵的城市带。对比城郊亮度差异，可以直观读出人口密度、产业布局与区域一体化的发展格局。', '/images/fu_img_city_lights.jpg', 4320, NULL, 1),
('极光椭圆带：特罗姆瑟上空的绿紫色光幕', 8, 'Suomi NPP / VIIRS', '挪威特罗姆瑟上空', '2025-03-22', '地磁暴期间，极光椭圆带向南扩展到北纬六十度附近，卫星夜间通道捕捉到沿海岸线分布的明亮极光带。绿色与紫红色对应不同高度和成分的氧、氮原子发光，强烈地磁活动也同时干扰短波通信与导航信号。', '/images/fu_img_aurora.jpg', 3750, NULL, 1),
('沙漠纹理：撒哈拉东部的纵向沙垄', 6, 'Terra / MODIS', '撒哈拉沙漠东部', '2025-05-27', '撒哈拉沙漠东部的沙丘与岩石台地，风向塑造出平行的纵向沙垄，浅色沙粒与深色基岩形成强烈对比。干涸河床在影像中呈树枝状延伸，偶发暴雨会在数小时内改变这些沟谷形态，留下短暂的水体痕迹。', '/images/fu_img_desert.jpg', 860, NULL, 1),
('河口湿地：密西西比河的鸟足状三角洲', 4, 'Landsat 8', '美国密西西比河三角洲', '2025-10-14', '密西西比河三角洲的河口湿地，河水携带的泥沙在入海口沉积，形成指状分汊的鸟足状三角洲。影像中可分辨出浑浊的淡水羽流与较清的近岸海水边界，湿地退化与海岸侵蚀在这一区域长期受到关注。', '/images/fu_img_river_delta.jpg', 1150, NULL, 1),
('细胞状对流：南印度洋的云场纹理', 2, 'Terra / MODIS', '南印度洋海面', '2026-01-08', '南印度洋上空开放细胞状对流的云场，云块呈六边形排列，中心晴空、边缘积云密布，是冷空气掠过暖海面时典型的边界层结构。这类云场对海洋热量向上输送和全球能量平衡具有重要作用。', '/images/fu_img_clouds.jpg', 640, NULL, 1),
('海冰边缘：威德尔海的破碎浮冰', 5, 'Sentinel-2', '南极威德尔海', '2026-02-11', '南极威德尔海夏季边缘的海冰分布，破碎的浮冰在风和洋流作用下聚集成片，冰间水道呈深色带状穿插其间。海冰的冻结与融化调节着海洋与大气之间的热量交换，也是极地生态系统赖以存在的基础。', '/images/fu_img_sea_ice.jpg', 540, NULL, 1);
```

### 15. 插入文章测试数据（8 条）

```sql
INSERT INTO fu_stories (fu_title, fu_category_id, fu_summary, fu_content, fu_cover, fu_author_id, fu_published_at, fu_view_count, fu_status) VALUES
('野火季的卫星视角', 3, '每年旱季，野火都会在卫星影像上留下清晰痕迹。本文从波段组合与热异常识别讲起，说明火点如何被发现、烟羽如何被追踪，也解释云层遮挡与分辨率带来的局限，帮助你读懂一张火情图里真正有用的信息，判断影像中的火情是否被低估。', '每年进入旱季，北半球中纬度地区的野火活动便进入高峰期。卫星之所以成为监测野火的重要工具，是因为它能在数小时内完成对大范围地表的重复观测，捕捉人眼难以察觉的热异常与烟羽扩散。\n\n在可见光影像中，燃烧过的区域往往呈现深褐色或灰黑色，与周围植被形成明显对比；而在短波红外与热红外波段，活跃火点会显示出极高的辐射温度。把不同波段组合成假彩色影像，火线、烟羽与未燃区域就能够在同一张图上被清楚区分。\n\n烟羽的走向同样重要。它记录了当时的风向与风速，也提示了下游可能受影响的地区。细颗粒物随烟羽抬升进入对流层，可以在高空输送上千公里，造成跨区域的空气质量下降，这也是为什么一场远方的山火会让城市天空变得浑浊。\n\n卫星并不是万能的。云层遮挡、扫描间隔与像元分辨率都会影响火点的识别，小规模地表火容易被漏判。因此在实际业务中，卫星热异常通常与地面瞭望、航空巡护和气象数据结合使用，形成多层次的监测网络。\n\n植被类型与地形也会改变火的传播方式。针叶林富含油脂，火势往往发展迅速；而草原火则更依赖风向与连续的可燃物。将卫星火点与植被类型图叠加，可以帮助判断火势可能的蔓延方向。\n\n火烧之后，卫星还能继续追踪恢复过程。新生的植被在近红外波段反射率更高，影像会从焦黑逐渐转为浅绿。对科研人员来说，这条时间序列比单张照片更有价值。\n\n对普通人而言，理解这些影像的意义在于建立一种尺度感：一场山火的边界在卫星图上或许只是几个像素的变化，而它背后是生态系统漫长的恢复过程。关注火情信息、遵守用火规定，是每个人都能参与的防火行动。', '/images/fu_img_wildfire.jpg', 3, '2025-08-20 10:20:00', 1680, 1),
('冰川退缩的十年记录', 5, '连续十年的卫星影像，把冰川的长度与面积变化变成可读取的记录。本文梳理光学与雷达观测方法，解释雪线、冰湖与海平面之间的关联，也说明这些数据为什么对水资源管理与长期气候评估如此重要，以及普通读者该如何看待逐年数据。', '冰川是气候系统中最敏感的元素之一。它不会像气温那样逐日波动，而是把多年的热量收支累积成肉眼可见的长度与面积变化。正因如此，连续十年的卫星影像，往往比任何单点观测都更能说明问题。\n\n早期识别冰川边界主要依靠可见光影像。冰与雪的高反射率让它们在影像中呈现明亮的白色，与深色基岩形成对比。但云、阴影与季节性积雪会干扰判断，研究者需要挑选夏季末期的无云影像，才能得到相对稳定的雪线位置。\n\n雷达数据弥补了光学影像的不足。微波可以穿透云层，并区分冰与水的介电特性。通过干涉测量，科学家还能得到冰川表面的微小形变，判断流动速度是在加快还是减缓。\n\n十年尺度的对比揭示出明显的趋势：许多山地冰川的末端持续向上游退缩，冰面湖泊的数量和面积同步增加。湖泊扩大又会加速冰体崩解，形成一种自我强化的过程，这也是冰川退缩常被形容为不可逆的原因之一。\n\n冰川退缩最直接的影响是水资源。依赖冰川融水补给的河流，在短期内可能出现径流增加，随后逐渐减少。农业灌溉、城市供水和水力发电都会受到牵连，影响范围远超山区本身。\n\n海平面上升是另一个长期后果。格陵兰与南极冰盖储存了地球上绝大部分淡水，它们的质量损失直接改变全球海平面。卫星重力测量与测高数据相互印证，让质量变化的估算越来越可靠。\n\n记录的意义在于对比与警醒。每一张新的影像都会加入时间序列，成为下一次评估的基准。对公众来说，理解这些数据背后的含义，比记住某个具体数字更为重要。', '/images/fu_img_glacier.jpg', 4, '2025-09-12 15:40:00', 1420, 1),
('从太空看大气河流', 2, '大气河流把热带水汽输送到中纬度，是暴雨与洪涝的重要推手。本文借助水汽通道、微波遥感与集合预报，说明这条狭长输送带如何形成、如何被观测，以及预报中最难把握的位置偏差为何难以消除，理解它有助于提前做好流域防御。', '大气河流是大气中狭长而强劲的水汽输送带，宽度通常只有几百公里，长度却可以延伸数千公里。它把热带与副热带海洋的水汽输送到中纬度地区，是许多地区降水的重要来源，也可能在短时间内引发极端降雨。\n\n在卫星水汽通道影像中，大气河流表现为一条明亮的带状结构。水汽对特定波段的辐射吸收强烈，因此通道亮度可以近似反映中高层大气的湿度分布。连续的多帧动画能让输送带的移动路径一目了然。\n\n微波遥感提供了更定量的一面。被动微波可以估算整层大气的水汽含量与云中液态水，主动雷达则能剖面观测降水结构。把两者结合，研究者能够判断这条水汽带里究竟有多少水会在哪里落下。\n\n地形是决定降水落区的关键。当暖湿气流遇到山脉被迫抬升，水汽迅速凝结，迎风坡容易出现持续性强降雨。这也是为什么同一条大气河流，可能在沿海造成洪涝，而在背风侧只留下大风。\n\n预报上的难点在于位置。大气河流的路径对初始场极为敏感，几百公里的偏差就足以让暴雨中心从一个流域移到另一个流域。集合预报通过多组初值给出概率分布，帮助决策者评估风险区间。\n\n在气候变化的背景下，变暖的大气能够容纳更多水汽，同一条输送带携带的水量可能增加，极端降水的强度也随之上升。这也是近年来相关研究受到关注的原因之一。\n\n理解大气河流还有现实价值。水库调度、城市排涝和山区防灾都需要提前数天知道可能的降水量。卫星观测与数值模式的结合，正在把这个窗口逐步延长，让防御工作更有准备。\n\n对个人而言，看到天气预报提到水汽输送带时，可以留意山区的降雨提示与河流水位变化。提前关注、减少不必要的进山活动，往往比事后的补救更有效。', '/images/fu_img_clouds.jpg', 5, '2026-01-19 09:15:00', 980, 1),
('城市灯光里的经济地理', 7, '夜间灯光记录的不只是照明习惯，还有人口密度与产业布局。本文从传感器演进讲到灯光与经济的相关性，结合城市形态的影像特征，说明为什么灯光数据必须结合本地背景谨慎解读，也提醒光污染带来的生态代价。', '夜间灯光是最容易被忽视的一种遥感数据。它不记录地表反射的太阳光，而是记录人类活动发出的辐射。正因如此，灯光影像常被用来观察人口分布、城市化进程与经济活动强度。\n\n早期的灯光数据来自扫描辐射计，空间分辨率较低，一个像元往往覆盖数平方公里。新一代传感器提高了分辨率并拓宽了动态范围，使核心城区不再过度饱和，城郊的微弱灯光也能被记录。\n\n灯光亮度与人口密度存在相关性，但并非简单的线性关系。照明习惯、路灯标准与能源结构都会影响亮度，处于不同发展阶段的地区，同一亮度可能对应不同的人口规模。使用时必须结合当地背景进行校正。\n\n城市形态在灯光图上格外清晰。单中心城市呈现为亮度向外递减的同心结构，多中心城市则表现为若干高亮团块由交通走廊串联。沿河流与海岸线分布的灯光带，往往对应着历史形成的产业格局。\n\n灯光的变化也是经济变化的信号。新建的产业园区会在影像中迅速点亮，而衰退地区的亮度则可能逐年下降。把多年灯光序列与统计数据对照，可以辅助判断区域发展的差异。\n\n灯光数据还被用于灾害评估。地震或台风过后，受影响区域的亮度会明显下降，与灾前影像对比可以快速圈定停电范围，为救援调度提供依据。这种近乎实时的信息，是传统统计难以提供的。\n\n当然，灯光也带来光污染问题。过度照明不仅浪费能源，还影响夜行动物、昆虫迁徙与人类睡眠。合理的照明设计应当在安全需求与生态保护之间取得平衡。\n\n不过，灯光并不是万能的指标。一个地区可能因为节能改造而变暗，也可能因为节日庆典短暂变亮。研究者需要多期平均与异常检测，才能把真正的趋势从噪声中分离出来。\n\n从太空看城市，最直观的印象是那些明亮的斑点。它们既是文明的印记，也是需要被认真管理的资源。', '/images/fu_img_city_lights.jpg', 6, '2025-12-05 20:30:00', 1240, 1),
('海洋颜色的季节密码', 4, '海洋的颜色由浮游植物、泥沙与溶解物质共同决定。本文解释水色遥感的反演原理，梳理藻华的季节节律与上升流的关系，并讨论升温背景下初级生产力可能出现的变化，以及长期观测序列为何不可替代。', '海洋的颜色主要由水中的悬浮物与溶解物质决定。浮游植物含有叶绿素，会吸收蓝光并反射绿光，因此藻类丰富的海域在卫星影像中呈现青绿色；泥沙含量高的近岸水体偏黄褐色；而清澈的开阔大洋则呈现深邃的蓝色。\n\n水色遥感正是利用这一原理。传感器在多个窄波段测量离水辐射，通过波段比值反演叶绿素浓度。不同算法适用于不同水体类型，近岸二类水体的反演难度明显高于开阔大洋。\n\n季节变化让海洋颜色呈现出规律的节律。春季光照增强、营养盐上涌，浮游植物大量繁殖，形成大范围的藻华；冬季混合层加深，光照不足，生物量随之下降。这条年循环曲线被称为海洋的呼吸。\n\n上升流区域是例外中的例外。秘鲁沿岸、本格拉沿岸等地的深层冷水携带丰富营养盐上涌，支撑起全球最重要的渔业资源。卫星可以及时捕捉这些区域的藻华信号，为渔业管理提供参考。\n\n气候变化正在改变这套节律。海水升温使层结加强，营养盐上涌受阻，部分海域的初级生产力可能下降；与此同时，有害藻华的发生频率在上升，对养殖业与沿海居民健康构成威胁。\n\n此外，河口与近岸水体的颜色还受到陆源输入的影响。降雨带来的泥沙与营养盐会让近海水色在数天内明显改变，这也是监测陆海相互作用的重要窗口。\n\n对研究者而言，长期连续的遥感序列尤为珍贵。几十年的水色记录拼接起来，才能把短期波动与长期趋势区分开来，避免被某一年的异常值误导。\n\n理解海洋颜色不只是欣赏美景，更是监测生态系统健康的手段。每一帧水色影像，都在记录海洋对气候变化的响应。普通人也能从这些变化中得到启示：海产品的季节与沿海的赤潮预警，都与海洋颜色息息相关。', '/images/fu_img_ocean.jpg', 7, '2025-11-22 11:05:00', 870, 1),
('火山热异常的识别方法', 6, '火山喷发前，地表温度往往已经悄悄改变。本文介绍热红外遥感识别火山热异常的基本思路，说明夜间观测、波段选择与阈值判定的取舍，也讨论卫星与地面监测如何配合，以及火山预警为什么依然困难。', '火山喷发前往往伴随地表热状态的改变。岩浆上升、地热活动增强与裂隙扩张都会使局部温度升高，这些变化虽然微弱，却可以被热红外传感器捕捉。热异常监测因此成为火山预警体系中的重要一环。\n\n热红外遥感的基本思路是比较目标像元与周围背景的辐射亮度。活火山口、熔岩流与新生裂隙通常显著高于背景，形成孤立的亮点。为了避免把工业热源或太阳反射误判为火山活动，算法会设置阈值并引入背景温度估计。\n\n夜间影像更适合热异常识别。白天太阳辐射强烈，地表温度差异被削弱；夜间地物逐渐冷却，热异常相对突出。因此多数火山监测产品都优先使用夜间过境的数据。\n\n中红外与短波红外波段对高温目标尤为敏感。它们不仅能够探测到活跃熔岩，还能估算辐射功率，进而推断喷发强度。结合可见光影像中的火山灰柱与熔岩流范围，可以较完整地还原一次喷发过程。\n\n火山灰对航空安全的影响不容忽视。灰云中的颗粒会损伤发动机叶片，历史上多次航班险情都与火山灰有关。卫星监测与航空预警的联动，使得灰云扩散路径能够在数小时内被通报。\n\n地面监测与卫星观测并不是替代关系。地震台网、GPS 形变与气体排放测量能提供更连续的时间序列，而卫星则擅长空间上的覆盖。两者结合，才能对一座火山的活动状态做出更可靠的判断，冰岛与意大利的活跃火山区已经采用这样的联合监测。\n\n尽管技术不断进步，火山预测仍然困难。热异常可能出现数周后才喷发，也可能多次出现却始终没有喷发。卫星数据的价值，在于提供连续、客观的观测记录，帮助科学家缩小不确定性。\n\n对居住在山区的居民而言，理解预警信息的含义、熟悉撤离路线，比单纯关注影像更重要。', '/images/fu_img_volcano.jpg', 8, '2025-06-14 07:50:00', 1130, 1),
('极光预报背后的空间天气', 8, '极光是太阳风与地球磁场共同作用的产物。本文从日冕物质抛射讲起，说明卫星如何监测太阳风、模型如何推算到达时间，并介绍 Kp 指数与地面观测时云量、光污染的影响，帮助你更理性地安排一次极光观测。', '极光是太阳风与地球磁场相互作用的结果。太阳持续向外抛射带电粒子，当这些粒子沿磁力线进入极区高层大气，与氧、氮原子碰撞便发出光芒。绿色对应较低高度的氧原子，紫红色则与氮分子和更高处的氧有关。\n\n一次强烈的极光事件，背后往往是一次太阳活动。日冕物质抛射会把大量等离子体送入行星际空间，若其磁场方向与地球磁场相反，能量耦合效率显著提高，地磁扰动随之增强。\n\n卫星在这一链条中承担监测任务。位于日地之间的观测器持续测量太阳风速度、密度与磁场，为数值模型提供上游边界条件。模型据此推算扰动到达地球的时间，通常能提前数十小时给出预警。\n\n极光椭圆带的位置与强度是预报的核心指标。地磁活动增强时，椭圆带向低纬扩展，中纬度地区也可能看到极光。Kp 指数是对全球地磁扰动强度的分级，数值越高，可见范围越广。\n\n极光的颜色还与观测高度有关。绿色通常出现在一百到一百五十公里的高度，红色来自更高处的氧原子，需要更长的激发时间，因此在强事件中才容易看到。肉眼所见的颜色往往比长曝光照片更淡，这也是摄影作品与真实观感存在差异的原因。\n\n空间天气的影响远不止夜景。强地磁暴会诱发强烈的地磁感应电流，威胁电网与管道；电离层扰动会干扰短波通信与卫星导航定位，航班极区航线也需要调整。\n\n近年来越来越多的手机应用提供极光提醒，它们大多基于 Kp 预报与云量数据。使用时应当注意，提醒只代表概率，真正的观测仍需要现场条件配合。\n\n对普通观测者来说，预报只是参考。云量、光污染与月相同样决定能否看到极光。选择远离城市灯光、视野开阔的地点，耐心等待，往往比追逐最高指数更实际。', '/images/fu_img_aurora.jpg', 2, '2025-04-02 21:10:00', 1560, 1),
('地球全景照是如何拍成的', 1, '一张完整的地球圆盘，并不是一次快门的结果。本文从极轨扫描与轨道拼接讲起，解释云层断裂如何被处理、色彩为何经过合成，说明这类影像在科学传播中的独特价值，以及它与人眼所见之间的差异。', '从太空回望地球的完整圆盘，是许多人认识这颗行星的起点。这样的影像并非一次快门的结果，而是传感器沿轨道连续扫描、再拼接合成的产物。理解它的制作过程，能帮助我们更准确地阅读画面中的信息。\n\n极地轨道卫星在数百公里的高度上自北向南飞行，传感器以固定的幅宽扫过地表。随着地球自转，相邻轨道之间形成重叠，最终覆盖全球。单条轨道的数据只包含一条狭长的条带，需要多天数据才能拼出一幅完整圆盘。\n\n云层是拼接时最大的挑战。不同日期拍摄的区域云系自然不连续，直接拼接会出现明显的断裂。为得到视觉协调的全圆盘图，处理流程会优先选择同一天内、相近时段的数据，并对边缘区域做辐射校正。\n\n色彩同样经过处理。人眼看到的可见光只是电磁波谱中很窄的一段，传感器可以记录更多波段。发布时常将多个波段合成为真彩色或假彩色，以突出植被、水体、云与气溶胶的差异。因此画面中的颜色未必与肉眼所见完全一致。\n\n值得一提的是，早期一些经典的全圆盘影像并非单颗卫星一次拍摄。部分画面由多条轨道的数据在后期合成，甚至拼接了不同日期的观测，因此云系分布是一种经过理想化处理的组合，而非某一时刻的真实状态。\n\n这类影像的科学价值在于整体性。云带、气旋、沙尘与海冰分布能在同一画面中呈现，帮助研究者理解不同圈层之间的相互作用。它也是公众科普最有效的素材之一。\n\n当我们凝视那颗蓝色的圆盘时，看到的不只是一张照片，而是无数条轨道、无数次扫描与大量校正工作的结果。它提醒我们，地球是一个有限而相互联系的整体。', '/images/fu_img_earth_full.jpg', 1, '2025-06-30 08:00:00', 2210, 1);
```

### 16. 插入收藏测试数据（8 条）

```sql
INSERT INTO fu_favorites (fu_user_id, fu_image_id, fu_created_at) VALUES
(2, 3, '2025-08-21 09:30:00'),
(3, 6, '2025-08-25 14:12:00'),
(4, 8, '2025-09-02 22:05:00'),
(5, 1, '2025-09-10 18:40:00'),
(6, 10, '2025-10-16 10:25:00'),
(7, 2, '2025-11-01 08:15:00'),
(8, 9, '2025-11-18 16:50:00'),
(3, 12, '2026-02-13 20:30:00');
```

### 17. 插入评论测试数据（8 条）

```sql
INSERT INTO fu_comments (fu_target_type, fu_target_id, fu_user_id, fu_content, fu_created_at) VALUES
('image', 3, 2, '看了这张野火影像，才知道烟羽能飘出这么远。', '2025-08-21 10:05:00'),
('image', 3, 6, '我们这边上周也受到烟霾影响，和文中说的情况很像。', '2025-08-22 19:40:00'),
('image', 7, 4, '城市灯光分布真的像一张经济地图，沿海和沿江一眼就能看出来。', '2026-01-16 21:18:00'),
('image', 1, 8, '第一次这么清楚地看到整颗地球，画面安静又震撼。', '2025-06-22 12:30:00'),
('story', 1, 5, '波段组合那一段讲得很清楚，想自己试着做一幅假彩色影像。', '2025-08-23 08:55:00'),
('story', 2, 7, '看完去查了格陵兰的冰盖数据，这十年的变化确实明显。', '2025-09-14 16:22:00'),
('story', 7, 3, '原来极光预报和地磁指数关系这么大，下次观测前先看 Kp。', '2025-04-05 23:10:00'),
('story', 8, 6, '全圆盘照片的合成方法比想象中复杂，向处理数据的人致敬。', '2025-07-01 09:08:00');
```

### 18. 数据量校验

```sql
SELECT
  (SELECT COUNT(*) FROM fu_users) AS fu_users_total,
  (SELECT COUNT(*) FROM fu_tokens) AS fu_tokens_total,
  (SELECT COUNT(*) FROM fu_categories) AS fu_categories_total,
  (SELECT COUNT(*) FROM fu_images) AS fu_images_total,
  (SELECT COUNT(*) FROM fu_stories) AS fu_stories_total,
  (SELECT COUNT(*) FROM fu_favorites) AS fu_favorites_total,
  (SELECT COUNT(*) FROM fu_comments) AS fu_comments_total;
```

### 19. 执行结果（2026-12-03）

```text
fu_users: 8 行
fu_tokens: 8 行
fu_categories: 8 行
fu_images: 12 行
fu_stories: 8 行
fu_favorites: 8 行
fu_comments: 8 行
```
