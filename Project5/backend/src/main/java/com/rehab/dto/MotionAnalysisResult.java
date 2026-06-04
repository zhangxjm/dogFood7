package com.rehab.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class MotionAnalysisResult {
    private Integer accuracyScore;
    private Integer postureScore;
    private Map<String, Double> deviationAngles;
    private List<String> correctionSuggestions;
    private String feedback;
    private Boolean isCorrect;
}
