package com.rehab.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.rehab.entity.Exercise;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ExerciseRepository extends BaseMapper<Exercise> {
}
