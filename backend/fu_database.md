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
