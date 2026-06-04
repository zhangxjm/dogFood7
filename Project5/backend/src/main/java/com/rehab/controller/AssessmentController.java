package com.rehab.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.rehab.common.Result;
import com.rehab.entity.AssessmentReport;
import com.rehab.repository.AssessmentReportRepository;
import com.rehab.service.MedicalAssessmentService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Api(tags = "评估报告管理")
@RestController
@RequestMapping("/assessment")
@CrossOrigin
public class AssessmentController {

    @Autowired
    private MedicalAssessmentService assessmentService;

    @Autowired
    private AssessmentReportRepository reportRepository;

    @ApiOperation("生成评估报告")
    @PostMapping("/generate")
    public Result<AssessmentReport> generateReport(
            @RequestParam Long userId,
            @RequestParam Long sessionId) {
        AssessmentReport report = assessmentService.generateAssessmentReport(userId, sessionId);
        return Result.success("报告生成成功", report);
    }

    @ApiOperation("获取用户评估报告列表")
    @GetMapping("/list")
    public Result<Page<AssessmentReport>> getUserReports(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<AssessmentReport> reportPage = new Page<>(page, size);
        reportRepository.selectPage(reportPage,
            new QueryWrapper<AssessmentReport>()
                .eq("user_id", userId)
                .eq("status", 1)
                .orderByDesc("report_date"));
        return Result.success(reportPage);
    }

    @ApiOperation("获取评估报告详情")
    @GetMapping("/{id}")
    public Result<AssessmentReport> getReportById(@PathVariable Long id) {
        AssessmentReport report = reportRepository.selectById(id);
        if (report == null) {
            return Result.error("评估报告不存在");
        }
        return Result.success(report);
    }

    @ApiOperation("获取用户训练进度报告")
    @GetMapping("/progress/{userId}")
    public Result<Map<String, Object>> getUserProgress(@PathVariable Long userId) {
        return Result.success(assessmentService.getUserProgressReport(userId));
    }

    @ApiOperation("删除评估报告")
    @DeleteMapping("/{id}")
    public Result<String> deleteReport(@PathVariable Long id) {
        AssessmentReport report = reportRepository.selectById(id);
        if (report == null) {
            return Result.error("评估报告不存在");
        }
        report.setStatus(0);
        reportRepository.updateById(report);
        return Result.success("删除成功");
    }
}
