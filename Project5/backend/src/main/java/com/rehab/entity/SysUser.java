package com.rehab.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data
@TableName("sys_user")
public class SysUser {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    private String username;
    
    private String password;
    
    private String realName;
    
    private Integer age;
    
    private String gender;
    
    private String phone;
    
    private String role;
    
    private Integer status;
    
    private String createTime;
    
    private String updateTime;
    
    @TableLogic
    private Integer deleted;
}
