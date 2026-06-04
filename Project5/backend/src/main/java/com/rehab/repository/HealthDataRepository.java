package com.rehab.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.rehab.entity.HealthData;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface HealthDataRepository extends BaseMapper<HealthData> {
}
