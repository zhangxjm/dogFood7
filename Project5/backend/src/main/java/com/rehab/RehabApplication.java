package com.rehab;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class RehabApplication {
    public static void main(String[] args) {
        SpringApplication.run(RehabApplication.class, args);
        System.out.println("================================================");
        System.out.println("  银发康复训练智能评估系统启动成功！");
        System.out.println("  后端API地址: http://localhost:8080/api");
        System.out.println("  API文档地址: http://localhost:8080/api/doc.html");
        System.out.println("  WebSocket地址: ws://localhost:8080/api/ws/training/{sessionId}");
        System.out.println("================================================");
    }
}
