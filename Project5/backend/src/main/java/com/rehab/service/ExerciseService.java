package com.rehab.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.rehab.entity.Exercise;
import com.rehab.repository.ExerciseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExerciseService extends ServiceImpl<ExerciseRepository, Exercise> {

    public List<Exercise> getExercisesByCategory(String category) {
        return list(new QueryWrapper<Exercise>()
            .eq("status", 1)
            .eq(category != null && !category.isEmpty(), "category", category)
            .orderByAsc("difficulty_level"));
    }

    public List<Exercise> getExercisesByDifficulty(Integer minLevel, Integer maxLevel) {
        return list(new QueryWrapper<Exercise>()
            .eq("status", 1)
            .ge(minLevel != null, "difficulty_level", minLevel)
            .le(maxLevel != null, "difficulty_level", maxLevel)
            .orderByAsc("difficulty_level"));
    }

    public List<String> getAllCategories() {
        return list(new QueryWrapper<Exercise>()
            .eq("status", 1)
            .select("DISTINCT category"))
            .stream()
            .map(Exercise::getCategory)
            .toList();
    }
}
