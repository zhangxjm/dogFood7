package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@TableName("assessment_report")
public class AssessmentReport {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private Long sessionId;
    
    private LocalDate reportDate;
    
    private Integer overallScore;
    
    private Integer accuracyScore;
    
    private Integer postureScore;
    
    private Integer enduranceScore;
    
    private Integer progressScore;
    
    private String strengthAnalysis;
    
    private String weaknessAnalysis;
    
    private String improvementSuggestions;
    
    private String trainingPlan;
    
    private String medicalAdvice;
    
    private String reportData;
    
    private Integer status;
    
    private String createTime;
    
    private String updateTime;
    
    @TableLogic
    private Integer deleted;
}
