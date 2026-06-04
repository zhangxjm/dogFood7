package com.rehab.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.rehab.entity.TrainingSession;
import com.rehab.repository.TrainingSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TrainingSessionService extends ServiceImpl<TrainingSessionRepository, TrainingSession> {

    @Autowired
    private MedicalAssessmentService assessmentService;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public TrainingSession startSession(Long userId, Long exerciseId) {
        TrainingSession session = new TrainingSession();
        session.setUserId(userId);
        session.setExerciseId(exerciseId);
        session.setStartTime(LocalDateTime.now().format(FORMATTER));
        session.setCreateTime(LocalDateTime.now().format(FORMATTER));
        session.setUpdateTime(LocalDateTime.now().format(FORMATTER));
        session.setCompletionStatus("ongoing");
        save(session);
        return session;
    }

    public TrainingSession endSession(Long sessionId) {
        TrainingSession session = getById(sessionId);
        if (session == null) {
            return null;
        }
        
        session.setEndTime(LocalDateTime.now().format(FORMATTER));
        session.setUpdateTime(LocalDateTime.now().format(FORMATTER));
        if (session.getStartTime() != null) {
            LocalDateTime start = LocalDateTime.parse(session.getStartTime(), FORMATTER);
            LocalDateTime end = LocalDateTime.parse(session.getEndTime(), FORMATTER);
            session.setDuration((int) Duration.between(start, end).getSeconds());
        }
        session.setCompletionStatus("completed");
        updateById(session);
        
        assessmentService.generateAssessmentReport(session.getUserId(), sessionId);
        
        return session;
    }

    public Page<TrainingSession> getUserSessions(Long userId, int page, int size) {
        return page(new Page<>(page, size),
            new QueryWrapper<TrainingSession>()
                .eq("user_id", userId)
                .orderByDesc("start_time"));
    }

    public List<TrainingSession> getRecentSessions(Long userId, int limit) {
        return list(new QueryWrapper<TrainingSession>()
            .eq("user_id", userId)
            .eq("completion_status", "completed")
            .orderByDesc("start_time")
            .last("LIMIT " + limit));
    }

    public Map<String, Object> getUserTrainingStats(Long userId) {
        List<TrainingSession> sessions = list(new QueryWrapper<TrainingSession>()
            .eq("user_id", userId)
            .eq("completion_status", "completed"));
        
        Map<String, Object> stats = new HashMap<>();
        int totalSessions = sessions.size();
        int totalDuration = sessions.stream()
            .mapToInt(s -> s.getDuration() != null ? s.getDuration() : 0)
            .sum();
        double avgScore = sessions.stream()
            .mapToInt(s -> s.getTotalScore() != null ? s.getTotalScore() : 0)
            .average()
            .orElse(0);
        
        LocalDateTime today = LocalDateTime.now().toLocalDate().atStartOfDay();
        int todaySessions = (int) sessions.stream()
            .filter(s -> {
                if (s.getStartTime() == null) return false;
                try {
                    LocalDateTime startTime = LocalDateTime.parse(s.getStartTime(), FORMATTER);
                    return startTime.isAfter(today);
                } catch (Exception e) {
                    return false;
                }
            })
            .count();
        
        stats.put("totalSessions", totalSessions);
        stats.put("totalDuration", totalDuration);
        stats.put("avgScore", Math.round(avgScore * 10.0) / 10.0);
        stats.put("todaySessions", todaySessions);
        
        return stats;
    }
}
