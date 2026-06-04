package com.rehab.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.rehab.entity.TrainingPlan;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TrainingPlanRepository extends BaseMapper<TrainingPlan> {
}
