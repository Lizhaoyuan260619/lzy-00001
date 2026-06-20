# 家庭记账本

家庭日常开销记账系统，支持收入/支出记录、月度统计和类别排行。

## 项目结构

```
├── README.md
└── backend/
    ├── server.js          # Express 服务入口
    ├── db.js              # SQLite 数据库初始化与操作
    ├── package.json       # 项目依赖
    └── public/
        └── index.html     # 单页前端页面
```

## 启动方式

```bash
cd backend
npm install
npm start
```

服务启动后访问 http://localhost:3000

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/records | 添加记录（支持单条对象或批量数组） |
| GET | /api/records | 获取记录列表，可选参数：`?month=YYYY-MM`、`?type=income\|expense`、`?category=类别名`，可组合使用 |
| DELETE | /api/records/:id | 删除指定 ID 的记录 |
| GET | /api/stats/:month | 获取指定月份统计：总收入、总支出、结余、支出类别排行 |

## 功能说明

- **添加记录**：可一次添加多条。每条记录含类型（收入/支出）、类别（下拉选择 + 自定义）、金额、日期、备注
- **预设类别**：
  - 支出：餐饮、交通、购物、住房、水电、娱乐、医疗、教育、通讯、其他支出
  - 收入：工资、奖金、投资收益、兼职、红包、其他收入
  - 支持下拉中"自定义..."选项临时新增类别
- **记录筛选**：可按月份、类型（收入/支出/全部）、类别组合筛选
- **月度统计**：总收入、总支出、结余，以及支出类别金额排行榜
- **删除记录**：每条记录都有删除按钮，带二次确认

## 验证步骤

1. 启动服务后打开浏览器访问 http://localhost:3000
2. 在页面添加两条记录（如一笔工资收入、一笔餐饮支出）
3. 在记录列表中删除一条，确认删除成功
4. 在月度统计区域选择对应月份，点击"查看统计"，确认收入/支出/结余及类别排行正确
5. 也可用 curl 验证接口：
   ```bash
   # 添加记录
   curl -X POST http://localhost:3000/api/records -H "Content-Type: application/json" -d "[{\"type\":\"income\",\"category\":\"工资\",\"amount\":10000,\"date\":\"2026-06-15\",\"note\":\"6月工资\"}]"
   # 查看记录
   curl http://localhost:3000/api/records
   # 删除记录
   curl -X DELETE http://localhost:3000/api/records/1
   # 月度统计
   curl http://localhost:3000/api/stats/2026-06
   ```
