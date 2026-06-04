INSERT OR IGNORE INTO sys_user (id, username, password, real_name, age, gender, phone, role, status) VALUES
(1, 'admin', 'admin123', '系统管理员', 45, '男', '13800138000', 'admin', 1),
(2, 'admin01', 'admin123', '管理员01', 40, '男', '13800138010', 'admin', 1),
(3, 'doctor', 'doctor123', '张医生', 35, '女', '13800138001', 'doctor', 1),
(4, 'doctor01', 'doctor123', '李医生', 38, '男', '13800138011', 'doctor', 1),
(5, 'elder01', 'elder123', '李大爷', 72, '男', '13900139001', 'user', 1),
(6, 'elder02', 'elder123', '王奶奶', 68, '女', '13900139002', 'user', 1),
(7, 'elder03', 'elder123', '赵爷爷', 75, '男', '13900139003', 'user', 1);

INSERT OR IGNORE INTO exercise (id, name, category, difficulty_level, description, standard_points, target_muscles, estimated_duration, calories_burned, suitable_for, caution, video_url) VALUES
(1, '上肢抬举训练', '上肢训练', 1, '适用于肩关节活动受限的老年人，通过缓慢抬举上肢恢复肩部活动范围', '{"shoulderAngle": 90, "elbowAngle": 180, "wristAngle": 180, "backAngle": 90}', '三角肌、肱二头肌、肱三头肌', 300, 45, '肩周炎、肩袖损伤术后康复患者', '注意不要过度抬举，如有疼痛立即停止', '/videos/upper_lift.mp4'),
(2, '肘关节屈伸训练', '上肢训练', 1, '针对肘关节活动障碍的康复训练，通过缓慢屈伸肘关节恢复关节活动度', '{"elbowMinAngle": 45, "elbowMaxAngle": 160, "shoulderAngle": 45, "wristAngle": 180}', '肱二头肌、肱三头肌、前臂肌群', 300, 40, '肘关节僵硬、骨折术后康复患者', '保持动作缓慢匀速，避免用力过猛', '/videos/elbow_flexion.mp4'),
(3, '手腕旋转训练', '上肢训练', 1, '改善手腕关节活动度和灵活性的康复训练', '{"wristRotationMin": -45, "wristRotationMax": 45, "elbowAngle": 90, "shoulderAngle": 45}', '腕屈肌、腕伸肌、前臂旋前旋后肌', 240, 30, '手腕扭伤、腱鞘炎、中风后手腕功能障碍', '旋转幅度要循序渐进，不要强行旋转', '/videos/wrist_rotation.mp4'),
(4, '下肢直腿抬高训练', '下肢训练', 2, '增强大腿前侧肌肉力量，改善髋关节活动度', '{"hipAngle": 45, "kneeAngle": 180, "ankleAngle": 90, "backAngle": 180}', '股四头肌、髂腰肌、臀大肌', 300, 50, '膝关节骨性关节炎、大腿肌肉萎缩患者', '抬腿时保持膝盖伸直，不要弯曲', '/videos/leg_raise.mp4'),
(5, '膝关节屈伸训练', '下肢训练', 1, '改善膝关节活动度，增强膝关节周围肌肉力量', '{"kneeMinAngle": 90, "kneeMaxAngle": 160, "hipAngle": 90, "ankleAngle": 90}', '股四头肌、腘绳肌、小腿三头肌', 300, 45, '膝关节骨性关节炎、半月板损伤术后患者', '屈伸动作要缓慢，避免膝盖内扣', '/videos/knee_flexion.mp4'),
(6, '踝关节环绕训练', '下肢训练', 1, '改善踝关节活动度，增强踝关节稳定性', '{"ankleRotationMin": -30, "ankleRotationMax": 30, "kneeAngle": 180, "hipAngle": 90}', '胫骨前肌、腓骨长短肌、小腿三头肌', 240, 30, '踝关节扭伤、踝关节僵硬患者', '环绕时保持动作连贯，幅度由小到大', '/videos/ankle_rotation.mp4'),
(7, '站立平衡训练', '平衡训练', 2, '提高站立平衡能力，预防跌倒', '{"centerOfGravityX": 0, "centerOfGravityY": 0, "leftKneeAngle": 180, "rightKneeAngle": 180}', '核心肌群、脚踝稳定肌群、腿部肌群', 180, 35, '平衡功能障碍、中风后偏瘫患者', '训练时旁边要有扶手或有人保护', '/videos/standing_balance.mp4'),
(8, '坐位体前屈训练', '柔韧训练', 1, '改善腰背部和下肢后侧柔韧性', '{"hipAngle": 90, "kneeAngle": 180, "spineAngle": 90, "reachDistance": 10}', '腘绳肌、竖脊肌、臀部肌群', 300, 40, '腰背部僵硬、下肢柔韧性差的老年人', '体前屈时不要弓背，动作要缓慢', '/videos/sit_reach.mp4'),
(9, '深呼吸训练', '呼吸训练', 1, '改善肺功能，增加肺活量', '{"chestExpansion": 5, "breathRate": 8, "inhaleTime": 4, "exhaleTime": 6}', '膈肌、肋间肌、呼吸辅助肌', 300, 20, '慢性阻塞性肺病、术后肺功能康复患者', '保持呼吸深长匀速，用鼻吸气用嘴呼气', '/videos/breathing.mp4'),
(10, '颈椎活动训练', '脊柱训练', 1, '改善颈椎活动度，缓解颈部肌肉紧张', '{"neckFlexion": 45, "neckExtension": 45, "neckRotationLeft": 60, "neckRotationRight": 60}', '胸锁乳突肌、斜方肌、颈深屈肌', 300, 35, '颈椎病、颈部肌肉劳损患者', '活动时速度要慢，如有头晕立即停止', '/videos/neck_mobility.mp4');

INSERT OR IGNORE INTO health_data (id, user_id, record_date, heart_rate, blood_pressure_high, blood_pressure_low, blood_oxygen, weight, height, bmi, pain_level, notes) VALUES
(1, 3, '2024-01-15', 72, 135, 85, 98, 68.5, 172, 23.1, 2, '身体状况良好，轻微关节疼痛'),
(2, 3, '2024-01-16', 70, 130, 82, 97, 68.3, 172, 23.1, 1, '睡眠质量好，疼痛减轻'),
(3, 3, '2024-01-17', 75, 138, 88, 96, 68.4, 172, 23.1, 3, '今天感觉关节有些僵硬'),
(4, 4, '2024-01-15', 68, 125, 78, 99, 56.2, 160, 22.0, 1, '身体状况良好'),
(5, 4, '2024-01-16', 65, 120, 75, 98, 56.0, 160, 21.9, 0, '状态很好'),
(6, 5, '2024-01-15', 78, 145, 92, 95, 75.8, 175, 24.8, 4, '血压偏高，关节疼痛明显');

INSERT OR IGNORE INTO training_plan (id, user_id, plan_name, description, start_date, end_date, exercises, frequency_per_week, target_duration, status) VALUES
(1, 3, '李大爷的康复训练计划', '针对右肩关节周围炎的个性化康复训练计划', '2024-01-15', '2024-03-15', '[1, 2, 7, 10]', 5, 1800, 1),
(2, 4, '王奶奶的康复训练计划', '针对膝关节骨性关节炎的康复训练计划', '2024-01-15', '2024-03-15', '[4, 5, 6, 8]', 4, 1500, 1),
(3, 5, '赵爷爷的康复训练计划', '综合康复训练计划，包含平衡和心肺功能训练', '2024-01-15', '2024-03-15', '[7, 8, 9, 10]', 3, 1200, 1);

INSERT OR IGNORE INTO training_session (id, user_id, exercise_id, start_time, end_time, duration, completion_status, total_score, accuracy_score, posture_score, endurance_score, feedback) VALUES
(1, 3, 1, '2024-01-16 09:00:00', '2024-01-16 09:05:30', 330, 'completed', 82, 85, 80, 81, '动作标准度良好，继续保持'),
(2, 3, 2, '2024-01-16 09:06:00', '2024-01-16 09:11:15', 315, 'completed', 78, 80, 76, 78, '肘关节屈伸幅度有待提高'),
(3, 3, 10, '2024-01-16 09:12:00', '2024-01-16 09:17:00', 300, 'completed', 85, 88, 83, 84, '颈椎活动度良好，继续保持'),
(4, 4, 4, '2024-01-16 10:00:00', '2024-01-16 10:05:20', 320, 'completed', 75, 78, 73, 74, '抬腿高度不够，需要加强'),
(5, 4, 5, '2024-01-16 10:06:00', '2024-01-16 10:11:30', 330, 'completed', 80, 82, 78, 80, '膝关节屈伸动作标准'),
(6, 5, 7, '2024-01-16 14:00:00', '2024-01-16 14:03:15', 195, 'completed', 68, 70, 65, 69, '平衡能力有待提高，建议加强训练');

INSERT OR IGNORE INTO assessment_report (id, user_id, session_id, report_date, overall_score, accuracy_score, posture_score, endurance_score, progress_score, strength_analysis, weakness_analysis, improvement_suggestions, training_plan, medical_advice, report_data) VALUES
(1, 3, 1, '2024-01-16', 82, 85, 80, 81, 85, '肩关节活动度良好，上肢肌肉力量恢复明显', '耐力稍显不足，需要增加训练时长', '建议每次训练增加5-10分钟，适当增加训练重量', '继续执行当前训练计划，每周5次，每次30分钟', '定期监测血压，保持良好心态', '{"sessions": 3, "totalDuration": 945, "avgScore": 81.7}'),
(2, 4, 4, '2024-01-16', 78, 80, 76, 77, 80, '膝关节活动度改善明显，依从性很好', '抬腿高度不足，股四头肌力量偏弱', '建议增加股四头肌力量训练，每次增加10个直腿抬高', '继续执行当前训练计划，可适当增加训练难度', '注意膝关节保暖，避免上下楼梯过多', '{"sessions": 2, "totalDuration": 650, "avgScore": 78.5}'),
(3, 5, 6, '2024-01-16', 68, 70, 65, 67, 72, '训练态度积极，能够完成基础动作', '平衡能力较差，站立时晃动明显', '建议从坐位平衡开始训练，逐步过渡到站立平衡', '调整训练计划，先以平衡和呼吸训练为主', '监测血压变化，必要时调整降压药物', '{"sessions": 1, "totalDuration": 195, "avgScore": 68}');
