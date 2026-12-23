-- ============================================================================
-- 开发/测试环境：8 个主要学科的阶段种子数据（依据 B站-课程数据文件.xlsx 与 B站课程大纲整理）
-- 说明：仅针对未删除的 8 个主学科；已存在同名阶段则跳过（幂等，可重复执行）
-- ============================================================================

USE `yszx`;

INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '编程基础入门', '📘', 1, 1 FROM `subject` WHERE `name` = 'AI应用与智能体开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Web 应用开发', '🌐', 2, 1 FROM `subject` WHERE `name` = 'AI应用与智能体开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '框架与微服务', '⚙️', 3, 1 FROM `subject` WHERE `name` = 'AI应用与智能体开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'AI 应用与智能体开发', '🤖', 4, 1 FROM `subject` WHERE `name` = 'AI应用与智能体开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '企业级项目实战', '🚀', 5, 1 FROM `subject` WHERE `name` = 'AI应用与智能体开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Python 编程基础', '🐍', 1, 1 FROM `subject` WHERE `name` = 'AI大模型开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '机器学习基础', '📈', 2, 1 FROM `subject` WHERE `name` = 'AI大模型开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '深度学习与神经网络', '🧠', 3, 1 FROM `subject` WHERE `name` = 'AI大模型开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'NLP 自然语言处理', '📝', 4, 1 FROM `subject` WHERE `name` = 'AI大模型开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '大模型微调与应用', '🚀', 5, 1 FROM `subject` WHERE `name` = 'AI大模型开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '机器人入门与硬件基础', '🔩', 1, 1 FROM `subject` WHERE `name` = 'AI具身智能机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '编程与嵌入式开发', '💻', 2, 1 FROM `subject` WHERE `name` = 'AI具身智能机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '机器人操作系统 ROS', '🤖', 3, 1 FROM `subject` WHERE `name` = 'AI具身智能机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '感知与运动控制', '👁️', 4, 1 FROM `subject` WHERE `name` = 'AI具身智能机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '具身智能项目实战', '🦾', 5, 1 FROM `subject` WHERE `name` = 'AI具身智能机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'C 语言编程基础', '📘', 1, 1 FROM `subject` WHERE `name` = 'AI嵌入式_机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '模拟电路与硬件基础', '🔌', 2, 1 FROM `subject` WHERE `name` = 'AI嵌入式_机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '嵌入式单片机开发', '🔩', 3, 1 FROM `subject` WHERE `name` = 'AI嵌入式_机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '机器人操作系统 ROS', '🤖', 4, 1 FROM `subject` WHERE `name` = 'AI嵌入式_机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '嵌入式项目实战', '🚀', 5, 1 FROM `subject` WHERE `name` = 'AI嵌入式_机器人开发' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '软件测试基础', '🧪', 1, 1 FROM `subject` WHERE `name` = 'AI测试' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Python 编程基础', '🐍', 2, 1 FROM `subject` WHERE `name` = 'AI测试' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Web 与移动端自动化', '📱', 3, 1 FROM `subject` WHERE `name` = 'AI测试' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '接口与性能测试', '🔗', 4, 1 FROM `subject` WHERE `name` = 'AI测试' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'AI 与智能体测试', '🤖', 5, 1 FROM `subject` WHERE `name` = 'AI测试' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Linux 基础入门', '🐧', 1, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Linux 系统与服务管理', '⚙️', 2, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Shell 脚本与 LAMP 部署', '📜', 3, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'MySQL 数据库运维', '🗄️', 4, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'Docker 与 Kubernetes 容器化', '🐳', 5, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '运维安全与架构实战', '🛡️', 6, 1 FROM `subject` WHERE `name` = 'AI运维' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '设计基础与 PS 入门', '🎨', 1, 1 FROM `subject` WHERE `name` = 'AI视觉设计' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '平面与品牌设计', '✏️', 2, 1 FROM `subject` WHERE `name` = 'AI视觉设计' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'C4D 三维设计', '🧊', 3, 1 FROM `subject` WHERE `name` = 'AI视觉设计' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '网页与 UI 视觉设计', '💻', 4, 1 FROM `subject` WHERE `name` = 'AI视觉设计' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, 'AIGC 商业视觉实战', '🤖', 5, 1 FROM `subject` WHERE `name` = 'AI视觉设计' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '视频剪辑基础', '🎬', 1, 1 FROM `subject` WHERE `name` = 'AI视频与短剧创作' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '影视包装与 AE 特效', '✨', 2, 1 FROM `subject` WHERE `name` = 'AI视频与短剧创作' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '影视制作进阶', '🎞️', 3, 1 FROM `subject` WHERE `name` = 'AI视频与短剧创作' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '短视频创作与运营', '📱', 4, 1 FROM `subject` WHERE `name` = 'AI视频与短剧创作' AND `delete_flag` = 0;
INSERT IGNORE INTO `stage` (`subject_id`, `name`, `icon`, `sort_order`, `status`)
SELECT `id`, '短剧与电影解说实战', '🎭', 5, 1 FROM `subject` WHERE `name` = 'AI视频与短剧创作' AND `delete_flag` = 0;
