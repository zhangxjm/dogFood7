package com.rehab.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.rehab.entity.TrainingPlan;
import com.rehab.repository.TrainingPlanRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TrainingPlanService extends ServiceImpl<TrainingPlanRepository, TrainingPlan> {

    public List<TrainingPlan> getUserPlans(Long userId) {
        return list(new QueryWrapper<TrainingPlan>()
            .eq("user_id", userId)
            .eq("status", 1)
            .orderByDesc("create_time"));
    }

    public TrainingPlan createPlan(TrainingPlan plan) {
        plan.setStatus(1);
        save(plan);
        return plan;
    }

    public boolean updatePlanStatus(Long id, Integer status) {
        TrainingPlan plan = getById(id);
        if (plan == null) {
            return false;
        }
        plan.setStatus(status);
        return updateById(plan);
    }
}
