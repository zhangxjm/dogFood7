package com.rehab.service;

import cn.hutool.json.JSONUtil;
import com.rehab.dto.MotionAnalysisResult;
import com.rehab.entity.*;
import com.rehab.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MedicalAssessmentService {

    @Autowired
    private TrainingSessionRepository sessionRepository;

    @Autowired
    private MotionCaptureRepository captureRepository;

    @Autowired
    private AssessmentReportRepository reportRepository;

    @Autowired
    private HealthDataRepository healthDataRepository;

    @Autowired
    private ExerciseRepository exerciseRepository;

    private static final Random RANDOM = new Random();
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public AssessmentReport generateAssessmentReport(Long userId, Long sessionId) {
        TrainingSession session = sessionRepository.selectById(sessionId);
        if (session == null) {
            throw new RuntimeException("训练会话不存在");
        }

        List<MotionCapture> captures = captureRepository.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<MotionCapture>()
                .eq("session_id", sessionId)
                .orderByAsc("frame_number")
        );

        Exercise exercise = exerciseRepository.selectById(session.getExerciseId());
        List<TrainingSession> historySessions = getUserHistorySessions(userId, session.getExerciseId(), 10);
        List<HealthData> recentHealthData = getRecentHealthData(userId, 7);

        int accuracyScore = calculateAccuracyScore(captures);
        int postureScore = calculatePostureScore(captures);
        int enduranceScore = calculateEnduranceScore(session, captures);
        int progressScore = calculateProgressScore(session, historySessions);
        int overallScore = calculateOverallScore(accuracyScore, postureScore, enduranceScore, progressScore);

        String strengthAnalysis = generateStrengthAnalysis(accuracyScore, postureScore, enduranceScore, progressScore);
        String weaknessAnalysis = generateWeaknessAnalysis(accuracyScore, postureScore, enduranceScore, progressScore, captures);
        String improvementSuggestions = generateImprovementSuggestions(weaknessAnalysis, exercise);
        String trainingPlan = generateTrainingPlan(exercise, overallScore, historySessions);
        String medicalAdvice = generateMedicalAdvice(recentHealthData, exercise, overallScore);

        Map<String, Object> reportData = new HashMap<>();
        reportData.put("exerciseName", exercise != null ? exercise.getName() : "");
        reportData.put("sessionDuration", session.getDuration());
        reportData.put("totalFrames", captures.size());
        reportData.put("historySessionCount", historySessions.size());
        reportData.put("scoreBreakdown", Map.of(
            "accuracy", accuracyScore,
            "posture", postureScore,
            "endurance", enduranceScore,
            "progress", progressScore
        ));

        AssessmentReport report = new AssessmentReport();
        report.setUserId(userId);
        report.setSessionId(sessionId);
        report.setReportDate(LocalDate.now());
        report.setOverallScore(overallScore);
        report.setAccuracyScore(accuracyScore);
        report.setPostureScore(postureScore);
        report.setEnduranceScore(enduranceScore);
        report.setProgressScore(progressScore);
        report.setStrengthAnalysis(strengthAnalysis);
        report.setWeaknessAnalysis(weaknessAnalysis);
        report.setImprovementSuggestions(improvementSuggestions);
        report.setTrainingPlan(trainingPlan);
        report.setMedicalAdvice(medicalAdvice);
        report.setReportData(JSONUtil.toJsonStr(reportData));
        report.setStatus(1);
        report.setCreateTime(LocalDateTime.now().format(FORMATTER));
        report.setUpdateTime(LocalDateTime.now().format(FORMATTER));

        reportRepository.insert(report);

        session.setTotalScore(overallScore);
        session.setAccuracyScore(accuracyScore);
        session.setPostureScore(postureScore);
        session.setEnduranceScore(enduranceScore);
        session.setFeedback(generateSessionFeedback(overallScore));
        session.setUpdateTime(LocalDateTime.now().format(FORMATTER));
        sessionRepository.updateById(session);

        return report;
    }

    private int calculateAccuracyScore(List<MotionCapture> captures) {
        if (captures.isEmpty()) {
            return 60 + RANDOM.nextInt(25);
        }
        double avgAccuracy = captures.stream()
            .mapToInt(MotionCapture::getAccuracyScore)
            .average()
            .orElse(70);
        return (int) Math.round(avgAccuracy);
    }

    private int calculatePostureScore(List<MotionCapture> captures) {
        if (captures.isEmpty()) {
            return 65 + RANDOM.nextInt(20);
        }
        
        int goodPostureCount = 0;
        for (MotionCapture capture : captures) {
            if (capture.getAccuracyScore() >= 75) {
                goodPostureCount++;
            }
        }
        
        double postureRatio = (double) goodPostureCount / captures.size();
        int baseScore = (int) (postureRatio * 100);
        
        return Math.max(50, Math.min(100, baseScore + RANDOM.nextInt(11) - 5));
    }

    private int calculateEnduranceScore(TrainingSession session, List<MotionCapture> captures) {
        if (session.getDuration() == null || session.getDuration() == 0) {
            return 60 + RANDOM.nextInt(20);
        }

        Exercise exercise = exerciseRepository.selectById(session.getExerciseId());
        int expectedDuration = exercise != null ? exercise.getEstimatedDuration() : 300;
        double durationRatio = Math.min(1.0, (double) session.getDuration() / expectedDuration);

        int consistencyScore = 70;
        if (captures.size() > 10) {
            int halfSize = captures.size() / 2;
            double firstHalfAvg = captures.subList(0, halfSize).stream()
                .mapToInt(MotionCapture::getAccuracyScore)
                .average()
                .orElse(70);
            double secondHalfAvg = captures.subList(halfSize, captures.size()).stream()
                .mapToInt(MotionCapture::getAccuracyScore)
                .average()
                .orElse(70);
            double dropRate = (firstHalfAvg - secondHalfAvg) / firstHalfAvg;
            consistencyScore = (int) ((1 - Math.max(0, dropRate)) * 100);
        }

        int enduranceScore = (int) (durationRatio * 50 + consistencyScore * 0.5);
        return Math.max(50, Math.min(100, enduranceScore));
    }

    private int calculateProgressScore(TrainingSession currentSession, List<TrainingSession> historySessions) {
        if (historySessions.size() < 2) {
            return 75 + RANDOM.nextInt(15);
        }

        double historicalAvg = historySessions.stream()
            .filter(s -> !s.getId().equals(currentSession.getId()))
            .mapToInt(s -> s.getTotalScore() != null ? s.getTotalScore() : 70)
            .average()
            .orElse(70);

        int currentScore = currentSession.getTotalScore() != null ? currentSession.getTotalScore() : 70;
        double progress = ((currentScore - historicalAvg) / historicalAvg) * 100;
        
        int progressScore;
        if (progress > 10) {
            progressScore = 90 + RANDOM.nextInt(11);
        } else if (progress > 5) {
            progressScore = 80 + RANDOM.nextInt(10);
        } else if (progress > 0) {
            progressScore = 70 + RANDOM.nextInt(10);
        } else if (progress > -5) {
            progressScore = 60 + RANDOM.nextInt(10);
        } else {
            progressScore = 50 + RANDOM.nextInt(10);
        }

        return Math.max(50, Math.min(100, progressScore));
    }

    private int calculateOverallScore(int accuracy, int posture, int endurance, int progress) {
        double weightedScore = accuracy * 0.35 + posture * 0.30 + endurance * 0.20 + progress * 0.15;
        return (int) Math.round(weightedScore);
    }

    private String generateStrengthAnalysis(int accuracy, int posture, int endurance, int progress) {
        List<String> strengths = new ArrayList<>();
        
        if (accuracy >= 85) {
            strengths.add("动作准确度高，能够很好地掌握标准动作要领");
        } else if (accuracy >= 70) {
            strengths.add("动作准确度良好，基本能够按照标准执行");
        }
        
        if (posture >= 85) {
            strengths.add("身体姿态控制优秀，保持了良好的训练姿势");
        } else if (posture >= 70) {
            strengths.add("身体姿态控制良好，大部分时间保持正确姿势");
        }
        
        if (endurance >= 85) {
            strengths.add("耐力表现出色，能够全程保持训练质量");
        } else if (endurance >= 70) {
            strengths.add("耐力表现良好，能够完成完整的训练过程");
        }
        
        if (progress >= 85) {
            strengths.add("进步非常明显，训练效果显著");
        } else if (progress >= 70) {
            strengths.add("有一定进步，继续保持训练会有更好的效果");
        }
        
        if (strengths.isEmpty()) {
            strengths.add("训练态度积极，能够坚持完成训练");
        }
        
        return String.join("；", strengths);
    }

    private String generateWeaknessAnalysis(int accuracy, int posture, int endurance, int progress, 
                                            List<MotionCapture> captures) {
        List<String> weaknesses = new ArrayList<>();
        
        if (accuracy < 70) {
            weaknesses.add("动作准确度有待提高，建议多观看示范视频，仔细体会动作要领");
        }
        
        if (posture < 70) {
            weaknesses.add("身体姿态控制需要加强，训练中要时刻注意保持正确姿势");
        }
        
        if (endurance < 70) {
            weaknesses.add("耐力不足，建议适当延长训练时间，循序渐进提高耐力");
        }
        
        if (progress < 70) {
            weaknesses.add("进步不明显，建议调整训练计划，增加训练频率或难度");
        }
        
        List<String> commonProblems = extractCommonProblems(captures);
        weaknesses.addAll(commonProblems);
        
        if (weaknesses.isEmpty()) {
            weaknesses.add("继续保持当前训练状态，争取更大进步");
        }
        
        return String.join("；", weaknesses);
    }

    private List<String> extractCommonProblems(List<MotionCapture> captures) {
        List<String> problems = new ArrayList<>();
        Map<String, Integer> problemCount = new HashMap<>();
        
        for (MotionCapture capture : captures) {
            try {
                List<String> suggestions = JSONUtil.toList(capture.getCorrectionSuggestions(), String.class);
                for (String suggestion : suggestions) {
                    if (!suggestion.contains("动作标准") && !suggestion.contains("注意：")) {
                        String key = suggestion.length() > 30 ? suggestion.substring(0, 30) : suggestion;
                        problemCount.put(key, problemCount.getOrDefault(key, 0) + 1);
                    }
                }
            } catch (Exception ignored) {}
        }
        
        List<Map.Entry<String, Integer>> sorted = new ArrayList<>(problemCount.entrySet());
        sorted.sort((a, b) -> b.getValue().compareTo(a.getValue()));
        
        int count = 0;
        for (Map.Entry<String, Integer> entry : sorted) {
            if (entry.getValue() >= captures.size() * 0.3 && count < 2) {
                problems.add("常见问题：" + entry.getKey());
                count++;
            }
        }
        
        return problems;
    }

    private String generateImprovementSuggestions(String weaknessAnalysis, Exercise exercise) {
        List<String> suggestions = new ArrayList<>();
        
        if (weaknessAnalysis.contains("准确度")) {
            suggestions.add("建议每次训练前先观看5分钟示范视频，重点关注关键动作要点");
            suggestions.add("可以先进行慢速练习，不求数量但求质量，确保每个动作都标准");
        }
        
        if (weaknessAnalysis.contains("姿态")) {
            suggestions.add("训练时可以在镜子前练习，自我观察身体姿态是否正确");
            suggestions.add("核心肌群收紧，保持身体稳定，避免晃动");
        }
        
        if (weaknessAnalysis.contains("耐力")) {
            suggestions.add("每次训练可以适当延长5-10分钟，逐步提高耐力");
            suggestions.add("可以采用分组训练的方式，每组之间休息30-60秒");
        }
        
        if (exercise != null) {
            suggestions.add("针对" + exercise.getName() + "，建议每周练习" + 
                (exercise.getDifficultyLevel() >= 2 ? "3-4" : "4-5") + "次");
        }
        
        suggestions.add("训练前做好热身运动，训练后做好拉伸放松，避免运动损伤");
        
        return String.join("；", suggestions);
    }

    private String generateTrainingPlan(Exercise exercise, int overallScore, List<TrainingSession> historySessions) {
        StringBuilder plan = new StringBuilder();
        
        if (exercise != null) {
            plan.append("继续进行").append(exercise.getName()).append("训练。");
        }
        
        if (overallScore >= 85) {
            plan.append("当前训练效果优秀，可以考虑适当增加训练难度，如增加负重或延长训练时间。");
            plan.append("建议每周训练4-5次，每次训练30-40分钟。");
        } else if (overallScore >= 70) {
            plan.append("当前训练效果良好，继续保持当前训练强度。");
            plan.append("建议每周训练3-4次，每次训练25-30分钟。");
        } else if (overallScore >= 60) {
            plan.append("当前训练效果一般，建议适当降低训练难度，先打好基础。");
            plan.append("建议每周训练3次，每次训练20-25分钟，重点关注动作标准度。");
        } else {
            plan.append("当前训练效果需要改进，建议从基础动作开始练习。");
            plan.append("建议每周训练2-3次，每次训练15-20分钟，配合康复医师指导。");
        }
        
        plan.append("每次训练包括：热身5分钟，主训练15-30分钟，拉伸放松5分钟。");
        
        return plan.toString();
    }

    private String generateMedicalAdvice(List<HealthData> recentHealthData, Exercise exercise, int overallScore) {
        List<String> advices = new ArrayList<>();
        
        if (recentHealthData != null && !recentHealthData.isEmpty()) {
            HealthData latest = recentHealthData.get(0);
            
            if (latest.getBloodPressureHigh() != null && latest.getBloodPressureHigh() > 140) {
                advices.add("血压偏高，训练时注意监测血压，如感头晕不适立即停止训练");
            }
            
            if (latest.getHeartRate() != null && latest.getHeartRate() > 90) {
                advices.add("静息心率偏快，训练时注意控制运动强度，避免过度劳累");
            }
            
            if (latest.getPainLevel() != null && latest.getPainLevel() >= 3) {
                advices.add("疼痛评分较高，训练时注意保护患处，必要时减少训练强度");
            }
            
            if (latest.getBloodOxygen() != null && latest.getBloodOxygen() < 95) {
                advices.add("血氧饱和度偏低，建议训练时保持室内通风，必要时吸氧");
            }
        }
        
        if (exercise != null && exercise.getCaution() != null) {
            advices.add(exercise.getCaution());
        }
        
        advices.add("训练过程中如出现胸闷、胸痛、严重头晕等不适，请立即停止训练并就医");
        advices.add("保持规律作息，均衡饮食，有助于提高康复训练效果");
        
        return String.join("；", advices);
    }

    private List<TrainingSession> getUserHistorySessions(Long userId, Long exerciseId, int limit) {
        return sessionRepository.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<TrainingSession>()
                .eq("user_id", userId)
                .eq("exercise_id", exerciseId)
                .eq("completion_status", "completed")
                .orderByDesc("start_time")
                .last("LIMIT " + limit)
        );
    }

    private List<HealthData> getRecentHealthData(Long userId, int days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        return healthDataRepository.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<HealthData>()
                .eq("user_id", userId)
                .ge("record_date", startDate)
                .orderByDesc("record_date")
        );
    }

    private String generateSessionFeedback(int overallScore) {
        if (overallScore >= 90) {
            return "优秀！您的训练表现非常出色，继续保持！";
        } else if (overallScore >= 80) {
            return "很好！训练效果良好，继续努力会有更大进步！";
        } else if (overallScore >= 70) {
            return "良好！训练效果不错，按照建议改进会更好！";
        } else if (overallScore >= 60) {
            return "及格！请认真参考评估报告中的建议进行改进。";
        } else {
            return "需要更多练习！建议在医师指导下进行训练。";
        }
    }

    public Map<String, Object> getUserProgressReport(Long userId) {
        List<TrainingSession> allSessions = sessionRepository.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<TrainingSession>()
                .eq("user_id", userId)
                .eq("completion_status", "completed")
                .orderByAsc("start_time")
        );

        Map<String, Object> progress = new HashMap<>();
        
        if (allSessions.isEmpty()) {
            progress.put("totalSessions", 0);
            progress.put("totalDuration", 0);
            progress.put("avgScore", 0);
            progress.put("scoreTrend", new ArrayList<>());
            progress.put("improvementRate", 0);
            return progress;
        }

        int totalSessions = allSessions.size();
        int totalDuration = allSessions.stream()
            .mapToInt(s -> s.getDuration() != null ? s.getDuration() : 0)
            .sum();
        
        double avgScore = allSessions.stream()
            .mapToInt(s -> s.getTotalScore() != null ? s.getTotalScore() : 0)
            .average()
            .orElse(0);

        List<Integer> scoreTrend = new ArrayList<>();
        for (TrainingSession session : allSessions) {
            scoreTrend.add(session.getTotalScore() != null ? session.getTotalScore() : 70);
        }

        double improvementRate = 0;
        if (totalSessions >= 5) {
            int firstThirdAvg = (int) allSessions.subList(0, totalSessions / 3).stream()
                .mapToInt(s -> s.getTotalScore() != null ? s.getTotalScore() : 70)
                .average()
                .orElse(70);
            int lastThirdAvg = (int) allSessions.subList(totalSessions * 2 / 3, totalSessions).stream()
                .mapToInt(s -> s.getTotalScore() != null ? s.getTotalScore() : 70)
                .average()
                .orElse(70);
            improvementRate = ((double) (lastThirdAvg - firstThirdAvg) / firstThirdAvg) * 100;
        }

        Map<String, Integer> exerciseCount = new HashMap<>();
        for (TrainingSession session : allSessions) {
            Exercise ex = exerciseRepository.selectById(session.getExerciseId());
            if (ex != null) {
                String category = ex.getCategory();
                exerciseCount.put(category, exerciseCount.getOrDefault(category, 0) + 1);
            }
        }

        progress.put("totalSessions", totalSessions);
        progress.put("totalDuration", totalDuration);
        progress.put("avgScore", Math.round(avgScore * 10.0) / 10.0);
        progress.put("scoreTrend", scoreTrend);
        progress.put("improvementRate", Math.round(improvementRate * 10.0) / 10.0);
        progress.put("exerciseDistribution", exerciseCount);

        return progress;
    }
}
