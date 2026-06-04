package com.rehab.controller;

import com.rehab.common.Result;
import com.rehab.dto.LoginDTO;
import com.rehab.entity.SysUser;
import com.rehab.service.SysUserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Api(tags = "认证管理")
@RestController
@RequestMapping("/auth")
@CrossOrigin
public class AuthController {

    @Autowired
    private SysUserService userService;

    @ApiOperation("用户登录")
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody LoginDTO loginDTO) {
        Map<String, Object> result = userService.login(loginDTO.getUsername(), loginDTO.getPassword());
        if ((Boolean) result.get("success")) {
            return Result.success("登录成功", result);
        } else {
            return Result.error(result.get("message").toString());
        }
    }

    @ApiOperation("用户登出")
    @PostMapping("/logout")
    public Result<String> logout() {
        return Result.success("登出成功");
    }

    @ApiOperation("获取当前用户信息")
    @GetMapping("/user/{id}")
    public Result<SysUser> getUserById(@PathVariable Long id) {
        SysUser user = userService.getById(id);
        if (user == null) {
            return Result.error("用户不存在");
        }
        user.setPassword(null);
        return Result.success(user);
    }

    @ApiOperation("更新用户信息")
    @PutMapping("/user")
    public Result<SysUser> updateUser(@RequestBody SysUser user) {
        boolean success = userService.updateById(user);
        if (success) {
            SysUser updated = userService.getById(user.getId());
            updated.setPassword(null);
            return Result.success("更新成功", updated);
        } else {
            return Result.error("更新失败");
        }
    }
}
