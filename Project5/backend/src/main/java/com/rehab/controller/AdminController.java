package com.rehab.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.rehab.common.Result;
import com.rehab.entity.SysUser;
import com.rehab.service.SysUserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Api(tags = "管理员管理")
@RestController
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {

    @Autowired
    private SysUserService userService;

    @ApiOperation("获取用户列表")
    @GetMapping("/users")
    public Result<Page<SysUser>> getUserList(
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<SysUser> userPage = new Page<>(page, size);
        QueryWrapper<SysUser> wrapper = new QueryWrapper<>();
        if (role != null && !role.isEmpty()) {
            wrapper.eq("role", role);
        }
        wrapper.orderByDesc("create_time");
        userService.page(userPage, wrapper);
        userPage.getRecords().forEach(u -> u.setPassword(null));
        return Result.success(userPage);
    }

    @ApiOperation("新增用户")
    @PostMapping("/user")
    public Result<SysUser> addUser(@RequestBody SysUser user) {
        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            user.setPassword("123456");
        }
        boolean success = userService.save(user);
        if (success) {
            user.setPassword(null);
            return Result.success("添加成功", user);
        } else {
            return Result.error("添加失败");
        }
    }

    @ApiOperation("更新用户状态")
    @PutMapping("/user/{id}/status")
    public Result<String> updateUserStatus(@PathVariable Long id, @RequestParam Integer status) {
        boolean success = userService.updateUserStatus(id, status);
        if (success) {
            return Result.success("状态更新成功");
        } else {
            return Result.error("更新失败");
        }
    }

    @ApiOperation("删除用户")
    @DeleteMapping("/user/{id}")
    public Result<String> deleteUser(@PathVariable Long id) {
        boolean success = userService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        } else {
            return Result.error("删除失败");
        }
    }

    @ApiOperation("获取用户角色列表")
    @GetMapping("/roles")
    public Result<List<Map<String, String>>> getRoles() {
        List<Map<String, String>> roles = List.of(
            Map.of("code", "admin", "name", "系统管理员"),
            Map.of("code", "doctor", "name", "康复医师"),
            Map.of("code", "user", "name", "普通用户")
        );
        return Result.success(roles);
    }

    @ApiOperation("获取系统统计")
    @GetMapping("/stats")
    public Result<Map<String, Object>> getSystemStats() {
        long totalUsers = userService.count(new QueryWrapper<SysUser>().eq("deleted", 0));
        long activeUsers = userService.count(new QueryWrapper<SysUser>().eq("status", 1).eq("deleted", 0));
        long elderUsers = userService.count(new QueryWrapper<SysUser>().eq("role", "user").eq("deleted", 0));
        long doctorUsers = userService.count(new QueryWrapper<SysUser>().eq("role", "doctor").eq("deleted", 0));

        Map<String, Object> stats = Map.of(
            "totalUsers", totalUsers,
            "activeUsers", activeUsers,
            "elderUsers", elderUsers,
            "doctorUsers", doctorUsers
        );
        return Result.success(stats);
    }
}
