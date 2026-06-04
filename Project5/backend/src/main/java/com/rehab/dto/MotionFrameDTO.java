package com.rehab.dto;

import lombok.Data;
import java.util.Map;

@Data
public class MotionFrameDTO {
    private Long sessionId;
    private Long exerciseId;
    private Integer frameNumber;
    private Map<String, Double> jointData;
    private Map<String, Double> angleData;
    private Long timestamp;
}
