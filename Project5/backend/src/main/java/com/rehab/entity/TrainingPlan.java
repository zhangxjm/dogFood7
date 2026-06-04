package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@TableName("training_plan")
public class TrainingPlan {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private String planName;
    
    private String description;
    
    private LocalDate startDate;
    
    private LocalDate endDate;
    
    private String exercises;
    
    private Integer frequencyPerWeek;
    
    private Integer targetDuration;
    
    private Integer status;
    
    private String createTime;
    
    private String updateTime;
    
    @TableLogic
    private Integer deleted;
}
