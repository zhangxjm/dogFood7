package com.rehab.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.rehab.entity.TrainingSession;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TrainingSessionRepository extends BaseMapper<TrainingSession> {
}
