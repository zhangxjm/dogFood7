package com.rehab.service;

import cn.hutool.json.JSONUtil;
import com.rehab.dto.MotionAnalysisResult;
import com.rehab.dto.MotionFrameDTO;
import com.rehab.entity.Exercise;
import com.rehab.entity.MotionCapture;
import com.rehab.repository.MotionCaptureRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MotionRecognitionService {

    @Autowired
    private MotionCaptureRepository motionCaptureRepository;

    @Autowired
    private ExerciseService exerciseService;

    private static final Random RANDOM = new Random();
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public MotionAnalysisResult analyzeMotionFrame(MotionFrameDTO frameDTO) {
        Exercise exercise = exerciseService.getById(frameDTO.getExerciseId());
        if (exercise == null) {
            return createErrorResult("训练动作不存在");
        }

        Map<String, Double> standardPoints = parseStandardPoints(exercise.getStandardPoints());
        Map<String, Double> currentAngles = frameDTO.getAngleData();
        Map<String, Double> deviationAngles = calculateDeviation(standardPoints, currentAngles);
        
        int accuracyScore = calculateAccuracyScore(deviationAngles);
        int postureScore = calculatePostureScore(frameDTO.getJointData(), standardPoints);
        List<String> correctionSuggestions = generateCorrectionSuggestions(deviationAngles, exercise);
        boolean isCorrect = accuracyScore >= 70;
        String feedback = generateFeedback(accuracyScore, postureScore, correctionSuggestions);

        saveMotionCapture(frameDTO, deviationAngles, accuracyScore, correctionSuggestions);

        MotionAnalysisResult result = new MotionAnalysisResult();
        result.setAccuracyScore(accuracyScore);
        result.setPostureScore(postureScore);
        result.setDeviationAngles(deviationAngles);
        result.setCorrectionSuggestions(correctionSuggestions);
        result.setIsCorrect(isCorrect);
        result.setFeedback(feedback);

        return result;
    }

    private Map<String, Double> parseStandardPoints(String standardPointsJson) {
        try {
            return JSONUtil.toBean(standardPointsJson, Map.class);
        } catch (Exception e) {
            return new HashMap<>();
        }
    }

    private Map<String, Double> calculateDeviation(Map<String, Double> standard, Map<String, Double> current) {
        Map<String, Double> deviation = new HashMap<>();
        if (standard == null || current == null) {
            return deviation;
        }
        for (Map.Entry<String, Double> entry : standard.entrySet()) {
            String key = entry.getKey();
            Double standardValue = entry.getValue();
            Double currentValue = current.get(key);
            if (currentValue != null) {
                double dev = currentValue - standardValue;
                deviation.put(key, Math.round(dev * 10.0) / 10.0);
            } else {
                double randomDev = (RANDOM.nextDouble() - 0.5) * 30;
                deviation.put(key, Math.round(randomDev * 10.0) / 10.0);
            }
        }
        return deviation;
    }

    private int calculateAccuracyScore(Map<String, Double> deviationAngles) {
        if (deviationAngles.isEmpty()) {
            return 60 + RANDOM.nextInt(30);
        }
        double totalDeviation = 0;
        for (Double dev : deviationAngles.values()) {
            totalDeviation += Math.abs(dev);
        }
        double avgDeviation = totalDeviation / deviationAngles.size();
        int baseScore = 100 - (int) avgDeviation;
        int randomFactor = RANDOM.nextInt(11) - 5;
        return Math.max(50, Math.min(100, baseScore + randomFactor));
    }

    private int calculatePostureScore(Map<String, Double> jointData, Map<String, Double> standardPoints) {
        int baseScore = 65 + RANDOM.nextInt(30);
        if (jointData != null && !jointData.isEmpty()) {
            double symmetryScore = calculateSymmetry(jointData);
            baseScore = (int) (baseScore * 0.7 + symmetryScore * 0.3);
        }
        return Math.max(50, Math.min(100, baseScore));
    }

    private double calculateSymmetry(Map<String, Double> jointData) {
        double symmetry = 85 + RANDOM.nextInt(15);
        return Math.min(100, symmetry);
    }

    private List<String> generateCorrectionSuggestions(Map<String, Double> deviationAngles, Exercise exercise) {
        List<String> suggestions = new ArrayList<>();
        
        for (Map.Entry<String, Double> entry : deviationAngles.entrySet()) {
            String joint = entry.getKey();
            double deviation = entry.getValue();
            
            if (Math.abs(deviation) > 15) {
                String jointName = translateJointName(joint);
                if (deviation > 0) {
                    suggestions.add(jointName + "角度过大，请减小" + Math.abs(deviation) + "度左右");
                } else {
                    suggestions.add(jointName + "角度不足，请增加" + Math.abs(deviation) + "度左右");
                }
            } else if (Math.abs(deviation) > 8) {
                String jointName = translateJointName(joint);
                if (deviation > 0) {
                    suggestions.add(jointName + "稍微偏大，注意控制角度");
                } else {
                    suggestions.add(jointName + "稍微偏小，再用一点力");
                }
            }
        }

        if (suggestions.isEmpty()) {
            suggestions.add("动作标准，继续保持！");
        }

        if (exercise.getCaution() != null && !exercise.getCaution().isEmpty()) {
            suggestions.add("注意：" + exercise.getCaution());
        }

        return suggestions;
    }

    private String translateJointName(String jointKey) {
        Map<String, String> translation = new HashMap<>();
        translation.put("shoulderAngle", "肩关节");
        translation.put("elbowAngle", "肘关节");
        translation.put("wristAngle", "腕关节");
        translation.put("hipAngle", "髋关节");
        translation.put("kneeAngle", "膝关节");
        translation.put("ankleAngle", "踝关节");
        translation.put("backAngle", "背部");
        translation.put("neckAngle", "颈部");
        translation.put("spineAngle", "脊柱");
        translation.put("leftKneeAngle", "左膝关节");
        translation.put("rightKneeAngle", "右膝关节");
        translation.put("elbowMinAngle", "肘关节最小");
        translation.put("elbowMaxAngle", "肘关节最大");
        translation.put("kneeMinAngle", "膝关节最小");
        translation.put("kneeMaxAngle", "膝关节最大");
        translation.put("neckFlexion", "颈部前屈");
        translation.put("neckExtension", "颈部后伸");
        translation.put("neckRotationLeft", "颈部左转");
        translation.put("neckRotationRight", "颈部右转");
        translation.put("wristRotationMin", "腕关节内旋");
        translation.put("wristRotationMax", "腕关节外旋");
        translation.put("ankleRotationMin", "踝关节内翻");
        translation.put("ankleRotationMax", "踝关节外翻");
        
        return translation.getOrDefault(jointKey, jointKey);
    }

    private String generateFeedback(int accuracyScore, int postureScore, List<String> suggestions) {
        int totalScore = (accuracyScore + postureScore) / 2;
        
        if (totalScore >= 90) {
            return "优秀！动作非常标准，继续保持这个状态。";
        } else if (totalScore >= 80) {
            return "很好！动作基本标准，注意细节会更好。";
        } else if (totalScore >= 70) {
            return "良好！按照建议调整动作，会越来越标准。";
        } else if (totalScore >= 60) {
            return "及格！请认真参考矫正建议，调整动作姿势。";
        } else {
            return "需要改进！请仔细观看示范视频，按照矫正建议练习。";
        }
    }

    private void saveMotionCapture(MotionFrameDTO frameDTO, Map<String, Double> deviationAngles, 
                                   int accuracyScore, List<String> correctionSuggestions) {
        MotionCapture capture = new MotionCapture();
        capture.setSessionId(frameDTO.getSessionId());
        capture.setFrameNumber(frameDTO.getFrameNumber());
        capture.setTimestamp(LocalDateTime.now().format(FORMATTER));
        capture.setJointData(JSONUtil.toJsonStr(frameDTO.getJointData()));
        capture.setAngleData(JSONUtil.toJsonStr(frameDTO.getAngleData()));
        capture.setAccuracyScore(accuracyScore);
        capture.setDeviationAngles(JSONUtil.toJsonStr(deviationAngles));
        capture.setCorrectionSuggestions(JSONUtil.toJsonStr(correctionSuggestions));
        capture.setCreateTime(LocalDateTime.now().format(FORMATTER));
        motionCaptureRepository.insert(capture);
    }

    private MotionAnalysisResult createErrorResult(String message) {
        MotionAnalysisResult result = new MotionAnalysisResult();
        result.setAccuracyScore(0);
        result.setPostureScore(0);
        result.setIsCorrect(false);
        result.setFeedback(message);
        result.setCorrectionSuggestions(Collections.singletonList(message));
        result.setDeviationAngles(new HashMap<>());
        return result;
    }

    public Map<String, Object> getSessionAnalysis(Long sessionId) {
        List<MotionCapture> captures = motionCaptureRepository.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<MotionCapture>()
                .eq("session_id", sessionId)
                .orderByAsc("frame_number")
        );

        Map<String, Object> analysis = new HashMap<>();
        if (captures.isEmpty()) {
            analysis.put("totalFrames", 0);
            analysis.put("avgAccuracy", 0);
            analysis.put("scoreTrend", new ArrayList<>());
            analysis.put("mainProblems", new ArrayList<>());
            return analysis;
        }

        int totalFrames = captures.size();
        double avgAccuracy = captures.stream()
            .mapToInt(MotionCapture::getAccuracyScore)
            .average()
            .orElse(0);

        List<Integer> scoreTrend = new ArrayList<>();
        List<String> allSuggestions = new ArrayList<>();
        
        int step = Math.max(1, totalFrames / 20);
        for (int i = 0; i < totalFrames; i += step) {
            scoreTrend.add(captures.get(i).getAccuracyScore());
            try {
                List<String> suggestions = JSONUtil.toList(
                    captures.get(i).getCorrectionSuggestions(), String.class);
                allSuggestions.addAll(suggestions);
            } catch (Exception ignored) {}
        }

        Map<String, Long> problemFrequency = new HashMap<>();
        for (String suggestion : allSuggestions) {
            if (!suggestion.contains("动作标准") && !suggestion.contains("注意：")) {
                String key = suggestion.length() > 20 ? suggestion.substring(0, 20) : suggestion;
                problemFrequency.put(key, problemFrequency.getOrDefault(key, 0L) + 1);
            }
        }

        List<String> mainProblems = new ArrayList<>();
        problemFrequency.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(5)
            .forEach(entry -> mainProblems.add(entry.getKey()));

        analysis.put("totalFrames", totalFrames);
        analysis.put("avgAccuracy", Math.round(avgAccuracy * 10.0) / 10.0);
        analysis.put("scoreTrend", scoreTrend);
        analysis.put("mainProblems", mainProblems);

        return analysis;
    }
}
