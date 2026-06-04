package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data
@TableName("exercise")
public class Exercise {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String name;
    
    private String category;
    
    private Integer difficultyLevel;
    
    private String description;
    
    private String standardPoints;
    
    private String targetMuscles;
    
    private Integer estimatedDuration;
    
    private Integer caloriesBurned;
    
    private String suitableFor;
    
    private String caution;
    
    private String videoUrl;
    
    private Integer status;
    
    private String createTime;
    
    private String updateTime;
    
    @TableLogic
    private Integer deleted;
}
