# Temp Monitor 服务说明

## 基本信息
- **端口**: 3000
- **目录**: /root/temp-monitor
- **功能**: 实时温度监控显示

## 技术架构
- **后端**: Node.js + Express + Socket.io
- **数据库**: SQLite (temp.db)
- **前端**: HTML + Chart.js

## 启动命令
```bash
cd /root/temp-monitor
node index.js
```

## 访问地址
```
http://47.114.115.78:3000
```

## 登录账号
- 用户名: admin
- 密码: temp2024

## 功能说明
1. **实时监控**: 每秒更新温度数据，曲线滚动显示
2. **历史查询**: 支持按时间段查询历史数据
3. **登录验证**: 所有页面需要登录访问

## 文件结构
```
temp-monitor/
├── index.js          # 服务端主程序
├── public/
│   ├── index.html    # 实时监控页面
│   ├── history.html  # 历史查询页面
│   └── login.html    # 登录页面
├── temp.db           # 温度数据数据库
└── package.json      # 依赖配置
```

## 数据流向
```
传感器/模拟 → 服务端存储 → 前端实时显示
```

## 注意事项
- 服务端每1秒模拟生成温度数据
- 数据自动存入 SQLite 数据库
- 前端通过 WebSocket 接收实时更新