package com.rehab.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.rehab.entity.HealthData;
import com.rehab.repository.HealthDataRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class HealthDataService extends ServiceImpl<HealthDataRepository, HealthData> {

    public List<HealthData> getUserHealthData(Long userId, int days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        return list(new QueryWrapper<HealthData>()
            .eq("user_id", userId)
            .ge("record_date", startDate)
            .orderByDesc("record_date"));
    }

    public HealthData getLatestHealthData(Long userId) {
        return getOne(new QueryWrapper<HealthData>()
            .eq("user_id", userId)
            .orderByDesc("record_date")
            .last("LIMIT 1"));
    }

    public HealthData addHealthData(HealthData data) {
        if (data.getRecordDate() == null) {
            data.setRecordDate(LocalDate.now());
        }
        if (data.getWeight() != null && data.getHeight() != null) {
            double heightInM = data.getHeight() / 100.0;
            data.setBmi(Math.round(data.getWeight() / (heightInM * heightInM) * 10.0) / 10.0);
        }
        save(data);
        return data;
    }
}
