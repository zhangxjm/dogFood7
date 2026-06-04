package com.rehab.controller;

import com.rehab.common.Result;
import com.rehab.entity.Exercise;
import com.rehab.service.ExerciseService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = "训练动作管理")
@RestController
@RequestMapping("/exercise")
@CrossOrigin
public class ExerciseController {

    @Autowired
    private ExerciseService exerciseService;

    @ApiOperation("获取所有训练动作分类")
    @GetMapping("/categories")
    public Result<List<String>> getCategories() {
        return Result.success(exerciseService.getAllCategories());
    }

    @ApiOperation("获取训练动作列表")
    @GetMapping("/list")
    public Result<List<Exercise>> getExercises(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer minLevel,
            @RequestParam(required = false) Integer maxLevel) {
        List<Exercise> exercises;
        if (category != null && !category.isEmpty()) {
            exercises = exerciseService.getExercisesByCategory(category);
        } else if (minLevel != null || maxLevel != null) {
            exercises = exerciseService.getExercisesByDifficulty(minLevel, maxLevel);
        } else {
            exercises = exerciseService.getExercisesByCategory(null);
        }
        return Result.success(exercises);
    }

    @ApiOperation("获取训练动作详情")
    @GetMapping("/{id}")
    public Result<Exercise> getExerciseById(@PathVariable Long id) {
        Exercise exercise = exerciseService.getById(id);
        if (exercise == null) {
            return Result.error("训练动作不存在");
        }
        return Result.success(exercise);
    }

    @ApiOperation("新增训练动作")
    @PostMapping
    public Result<Exercise> addExercise(@RequestBody Exercise exercise) {
        exerciseService.save(exercise);
        return Result.success("添加成功", exercise);
    }

    @ApiOperation("更新训练动作")
    @PutMapping
    public Result<Exercise> updateExercise(@RequestBody Exercise exercise) {
        boolean success = exerciseService.updateById(exercise);
        if (success) {
            return Result.success("更新成功", exerciseService.getById(exercise.getId()));
        } else {
            return Result.error("更新失败");
        }
    }

    @ApiOperation("删除训练动作")
    @DeleteMapping("/{id}")
    public Result<String> deleteExercise(@PathVariable Long id) {
        boolean success = exerciseService.removeById(id);
        if (success) {
            return Result.success("删除成功");
        } else {
            return Result.error("删除失败");
        }
    }
}
