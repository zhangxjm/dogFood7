package com.rehab.controller;

import com.rehab.common.Result;
import com.rehab.entity.TrainingPlan;
import com.rehab.service.TrainingPlanService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "训练计划管理")
@RestController
@RequestMapping("/plan")
@CrossOrigin
public class TrainingPlanController {

    @Autowired
    private TrainingPlanService planService;

    @ApiOperation("创建训练计划")
    @PostMapping
    public Result<TrainingPlan> createPlan(@RequestBody TrainingPlan plan) {
        TrainingPlan saved = planService.createPlan(plan);
        return Result.success("创建成功", saved);
    }

    @ApiOperation("获取用户训练计划列表")
    @GetMapping("/user/{userId}")
    public Result<List<TrainingPlan>> getUserPlans(@PathVariable Long userId) {
        return Result.success(planService.getUserPlans(userId));
    }

    @ApiOperation("获取训练计划详情")
    @GetMapping("/{id}")
    public Result<TrainingPlan> getPlanById(@PathVariable Long id) {
        TrainingPlan plan = planService.getById(id);
        if (plan == null) {
            return Result.error("训练计划不存在");
        }
        return Result.success(plan);
    }

    @ApiOperation("更新训练计划")
    @PutMapping
    public Result<TrainingPlan> updatePlan(@RequestBody TrainingPlan plan) {
        boolean success = planService.updateById(plan);
        if (success) {
            return Result.success("更新成功", planService.getById(plan.getId()));
        } else {
            return Result.error("更新失败");
        }
    }

    @ApiOperation("更新训练计划状态")
    @PutMapping("/{id}/status")
    public Result<String> updatePlanStatus(@PathVariable Long id, @RequestParam Integer status) {
        boolean success = planService.updatePlanStatus(id, status);
        if (success) {
            return Result.success("状态更新成功");
        } else {
            return Result.error("更新失败");
        }
    }

    @ApiOperation("删除训练计划")
    @DeleteMapping("/{id}")
    public Result<String> deletePlan(@PathVariable Long id) {
        boolean success = planService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        } else {
            return Result.error("删除失败");
        }
    }
}
