package com.rehab.controller;

import com.rehab.common.Result;
import com.rehab.entity.HealthData;
import com.rehab.service.HealthDataService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "健康数据管理")
@RestController
@RequestMapping("/health")
@CrossOrigin
public class HealthDataController {

    @Autowired
    private HealthDataService healthDataService;

    @ApiOperation("添加健康数据")
    @PostMapping
    public Result<HealthData> addHealthData(@RequestBody HealthData data) {
        HealthData saved = healthDataService.addHealthData(data);
        return Result.success("添加成功", saved);
    }

    @ApiOperation("获取用户健康数据")
    @GetMapping("/list")
    public Result<List<HealthData>> getUserHealthData(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "30") int days) {
        return Result.success(healthDataService.getUserHealthData(userId, days));
    }

    @ApiOperation("获取用户最新健康数据")
    @GetMapping("/latest/{userId}")
    public Result<HealthData> getLatestHealthData(@PathVariable Long userId) {
        HealthData data = healthDataService.getLatestHealthData(userId);
        if (data == null) {
            return Result.error("暂无健康数据");
        }
        return Result.success(data);
    }

    @ApiOperation("删除健康数据")
    @DeleteMapping("/{id}")
    public Result<String> deleteHealthData(@PathVariable Long id) {
        boolean success = healthDataService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        } else {
            return Result.error("删除失败");
        }
    }
}
