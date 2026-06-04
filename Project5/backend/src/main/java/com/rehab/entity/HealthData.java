package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@TableName("health_data")
public class HealthData {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private LocalDate recordDate;
    
    private Integer heartRate;
    
    private Integer bloodPressureHigh;
    
    private Integer bloodPressureLow;
    
    private Integer bloodOxygen;
    
    private Double weight;
    
    private Integer height;
    
    private Double bmi;
    
    private Integer painLevel;
    
    private String notes;
    
    private String createTime;
    
    @TableLogic
    private Integer deleted;
}
