package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data
@TableName("training_session")
public class TrainingSession {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private Long exerciseId;
    
    private String startTime;
    
    private String endTime;
    
    private Integer duration;
    
    private String completionStatus;
    
    private Integer totalScore;
    
    private Integer accuracyScore;
    
    private Integer postureScore;
    
    private Integer enduranceScore;
    
    private String feedback;
    
    private String createTime;
    
    private String updateTime;
    
    @TableLogic
    private Integer deleted;
}
