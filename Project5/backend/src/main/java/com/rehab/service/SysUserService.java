package com.rehab.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.rehab.entity.SysUser;
import com.rehab.repository.SysUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SysUserService extends ServiceImpl<SysUserRepository, SysUser> {

    private static final Logger log = LoggerFactory.getLogger(SysUserService.class);

    public Map<String, Object> login(String username, String password) {
        Map<String, Object> result = new HashMap<>();
        SysUser user = null;
        try {
            QueryWrapper<SysUser> wrapper = new QueryWrapper<>();
            wrapper.eq("username", username);
            List<SysUser> users = baseMapper.selectList(wrapper);
            user = users.isEmpty() ? null : users.get(0);
        } catch (Exception e) {
            log.error("Login query error for user: {}", username, e);
            result.put("success", false);
            result.put("message", "登录异常: " + e.getMessage());
            return result;
        }
        
        if (user == null) {
            result.put("success", false);
            result.put("message", "用户不存在");
            return result;
        }
        
        if (!user.getPassword().equals(password)) {
            result.put("success", false);
            result.put("message", "密码错误");
            return result;
        }
        
        if (user.getStatus() != 1) {
            result.put("success", false);
            result.put("message", "账号已被禁用");
            return result;
        }
        
        result.put("success", true);
        result.put("message", "登录成功");
        result.put("user", user);
        result.put("token", "token_" + System.currentTimeMillis() + "_" + user.getId());
        return result;
    }

    public List<SysUser> getUsersByRole(String role) {
        return list(new QueryWrapper<SysUser>().eq("role", role));
    }

    public boolean updateUserStatus(Long id, Integer status) {
        SysUser user = getById(id);
        if (user == null) {
            return false;
        }
        user.setStatus(status);
        return updateById(user);
    }
}
