# 系统端口列表

## 端口分配表

| 端口 | 服务名称 | 用途 | 访问地址 |
|------|----------|------|----------|
| 3000 | 后端API服务 | RESTful API 和 WebSocket | http://localhost:3000/api |
| 5173 | 前端开发服务器 | Vue3 Vite开发环境 | http://localhost:5173 |
| 8080 | 前端生产服务 (Docker) | Nginx静态服务 | http://localhost:8080 |
| 6379 | Redis缓存服务 (Docker) | 直播高并发缓存 | redis://localhost:6379 |

## 注意事项

1. **端口冲突检查**：启动服务前，请确保上述端口未被其他程序占用。
   
2. **Windows 查看端口占用**：
   ```cmd
   netstat -ano | findstr :端口号
   ```

3. **Linux/Mac 查看端口占用**：
   ```bash
   lsof -i :端口号
   ```

4. **修改端口**：如需修改端口，请同时更新 `.env` 文件和相应配置文件。

5. **Redis 服务**：Redis 需要通过 Docker 启动，端口 6379 仅供内部服务调用，不对外暴露。

6. **WebSocket**：后端 3000 端口同时支持 HTTP 和 WebSocket 协议，WebSocket 连接地址为 `ws://localhost:3000`。
