package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data
@TableName("motion_capture")
public class MotionCapture {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private Long sessionId;
    
    private Integer frameNumber;
    
    private String timestamp;
    
    private String jointData;
    
    private String angleData;
    
    private Integer accuracyScore;
    
    private String deviationAngles;
    
    private String correctionSuggestions;
    
    private String createTime;
    
    @TableLogic
    private Integer deleted;
}
