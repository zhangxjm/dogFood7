package com.rehab.websocket;

import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.rehab.dto.MotionAnalysisResult;
import com.rehab.dto.MotionFrameDTO;
import com.rehab.service.MotionRecognitionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.websocket.*;
import javax.websocket.server.PathParam;
import javax.websocket.server.ServerEndpoint;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Slf4j
@Component
@ServerEndpoint("/ws/training/{sessionId}")
public class TrainingWebSocketHandler {

    private static MotionRecognitionService motionRecognitionService;
    
    @Autowired
    public void setMotionRecognitionService(MotionRecognitionService service) {
        motionRecognitionService = service;
    }

    private static final Map<String, Session> sessionMap = new ConcurrentHashMap<>();
    private static final Map<String, AtomicInteger> frameCounters = new ConcurrentHashMap<>();
    private static final Map<String, Long> exerciseIdMap = new ConcurrentHashMap<>();

    @OnOpen
    public void onOpen(Session session, @PathParam("sessionId") String sessionId) {
        sessionMap.put(sessionId, session);
        frameCounters.put(sessionId, new AtomicInteger(0));
        log.info("WebSocket connection opened for session: {}", sessionId);
        
        sendMessage(sessionId, JSONUtil.createObj()
            .set("type", "connected")
            .set("message", "连接成功，可以开始传输动作数据")
            .set("sessionId", sessionId)
            .toString());
    }

    @OnMessage
    public void onMessage(String message, @PathParam("sessionId") String sessionId) {
        try {
            JSONObject msgObj = JSONUtil.parseObj(message);
            String type = msgObj.getStr("type", "frame");
            
            if ("ping".equals(type)) {
                sendMessage(sessionId, JSONUtil.createObj()
                    .set("type", "pong")
                    .set("timestamp", System.currentTimeMillis())
                    .toString());
                return;
            }
            
            if ("setExercise".equals(type)) {
                Long exerciseId = msgObj.getLong("exerciseId");
                exerciseIdMap.put(sessionId, exerciseId);
                log.info("Exercise set for session {}: {}", sessionId, exerciseId);
                sendMessage(sessionId, JSONUtil.createObj()
                    .set("type", "exerciseSet")
                    .set("exerciseId", exerciseId)
                    .set("message", "训练动作已设置")
                    .toString());
                return;
            }
            
            if ("frame".equals(type)) {
                processMotionFrame(sessionId, msgObj);
            }
            
        } catch (Exception e) {
            log.error("Error processing message for session {}: {}", sessionId, e.getMessage());
            sendError(sessionId, "消息处理失败: " + e.getMessage());
        }
    }

    private void processMotionFrame(String sessionId, JSONObject msgObj) {
        Long sId = Long.parseLong(sessionId);
        int frameNumber = frameCounters.get(sessionId).incrementAndGet();
        
        Map<String, Double> jointData = msgObj.getBean("jointData", Map.class);
        Map<String, Double> angleData = msgObj.getBean("angleData", Map.class);
        
        MotionFrameDTO frameDTO = new MotionFrameDTO();
        frameDTO.setSessionId(sId);
        frameDTO.setFrameNumber(frameNumber);
        frameDTO.setJointData(jointData);
        frameDTO.setAngleData(angleData);
        frameDTO.setExerciseId(exerciseIdMap.getOrDefault(sessionId, 1L));
        frameDTO.setTimestamp(System.currentTimeMillis());
        
        MotionAnalysisResult analysis = motionRecognitionService.analyzeMotionFrame(frameDTO);
        
        JSONObject response = JSONUtil.createObj()
            .set("type", "analysis")
            .set("frameNumber", frameNumber)
            .set("timestamp", System.currentTimeMillis())
            .set("accuracyScore", analysis.getAccuracyScore())
            .set("postureScore", analysis.getPostureScore())
            .set("isCorrect", analysis.getIsCorrect())
            .set("feedback", analysis.getFeedback())
            .set("deviationAngles", analysis.getDeviationAngles())
            .set("correctionSuggestions", analysis.getCorrectionSuggestions());
        
        sendMessage(sessionId, response.toString());
        
        if (frameNumber % 30 == 0) {
            JSONObject progressMsg = JSONUtil.createObj()
                .set("type", "progress")
                .set("framesProcessed", frameNumber)
                .set("message", "已处理 " + frameNumber + " 帧数据");
            sendMessage(sessionId, progressMsg.toString());
        }
    }

    @OnClose
    public void onClose(@PathParam("sessionId") String sessionId) {
        sessionMap.remove(sessionId);
        frameCounters.remove(sessionId);
        exerciseIdMap.remove(sessionId);
        log.info("WebSocket connection closed for session: {}", sessionId);
    }

    @OnError
    public void onError(Session session, Throwable error, @PathParam("sessionId") String sessionId) {
        log.error("WebSocket error for session {}: {}", sessionId, error.getMessage());
        sendError(sessionId, "连接错误: " + error.getMessage());
    }

    private void sendMessage(String sessionId, String message) {
        Session session = sessionMap.get(sessionId);
        if (session != null && session.isOpen()) {
            try {
                session.getBasicRemote().sendText(message);
            } catch (IOException e) {
                log.error("Failed to send message to session {}: {}", sessionId, e.getMessage());
            }
        }
    }

    private void sendError(String sessionId, String errorMessage) {
        JSONObject errorObj = JSONUtil.createObj()
            .set("type", "error")
            .set("message", errorMessage)
            .set("timestamp", System.currentTimeMillis());
        sendMessage(sessionId, errorObj.toString());
    }

    public static int getConnectedSessionsCount() {
        return sessionMap.size();
    }

    public static boolean isSessionConnected(String sessionId) {
        Session session = sessionMap.get(sessionId);
        return session != null && session.isOpen();
    }

    public static void broadcastMessage(String message) {
        for (String sessionId : sessionMap.keySet()) {
            sendMessageStatic(sessionId, message);
        }
    }

    private static void sendMessageStatic(String sessionId, String message) {
        Session session = sessionMap.get(sessionId);
        if (session != null && session.isOpen()) {
            try {
                session.getBasicRemote().sendText(message);
            } catch (IOException e) {
                log.error("Failed to send message to session {}: {}", sessionId, e.getMessage());
            }
        }
    }
}
