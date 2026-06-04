package com.rehab.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.rehab.common.Result;
import com.rehab.dto.TrainingSessionDTO;
import com.rehab.entity.TrainingSession;
import com.rehab.service.MotionRecognitionService;
import com.rehab.service.TrainingSessionService;
import com.rehab.websocket.TrainingWebSocketHandler;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Api(tags = "训练管理")
@RestController
@RequestMapping("/training")
@CrossOrigin
public class TrainingController {

    @Autowired
    private TrainingSessionService sessionService;

    @Autowired
    private MotionRecognitionService recognitionService;

    @ApiOperation("开始训练会话")
    @PostMapping("/start")
    public Result<TrainingSession> startSession(@RequestBody TrainingSessionDTO sessionDTO) {
        TrainingSession session = sessionService.startSession(
            sessionDTO.getUserId(), 
            sessionDTO.getExerciseId()
        );
        return Result.success("训练开始", session);
    }

    @ApiOperation("结束训练会话")
    @PostMapping("/end/{sessionId}")
    public Result<TrainingSession> endSession(@PathVariable Long sessionId) {
        TrainingSession session = sessionService.endSession(sessionId);
        if (session == null) {
            return Result.error("训练会话不存在");
        }
        return Result.success("训练结束", session);
    }

    @ApiOperation("获取用户训练会话列表")
    @GetMapping("/sessions")
    public Result<Page<TrainingSession>> getUserSessions(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(sessionService.getUserSessions(userId, page, size));
    }

    @ApiOperation("获取用户最近训练记录")
    @GetMapping("/recent")
    public Result<List<TrainingSession>> getRecentSessions(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "10") int limit) {
        return Result.success(sessionService.getRecentSessions(userId, limit));
    }

    @ApiOperation("获取用户训练统计")
    @GetMapping("/stats/{userId}")
    public Result<Map<String, Object>> getUserStats(@PathVariable Long userId) {
        return Result.success(sessionService.getUserTrainingStats(userId));
    }

    @ApiOperation("获取训练会话详情")
    @GetMapping("/session/{id}")
    public Result<TrainingSession> getSessionById(@PathVariable Long id) {
        TrainingSession session = sessionService.getById(id);
        if (session == null) {
            return Result.error("训练会话不存在");
        }
        return Result.success(session);
    }

    @ApiOperation("获取训练会话的动作分析")
    @GetMapping("/analysis/{sessionId}")
    public Result<Map<String, Object>> getSessionAnalysis(@PathVariable Long sessionId) {
        return Result.success(recognitionService.getSessionAnalysis(sessionId));
    }

    @ApiOperation("获取当前在线训练人数")
    @GetMapping("/online/count")
    public Result<Integer> getOnlineTrainingCount() {
        return Result.success(TrainingWebSocketHandler.getConnectedSessionsCount());
    }
}
