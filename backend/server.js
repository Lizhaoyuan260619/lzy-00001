const express = require('express');
const cors = require('cors');
const path = require('path');
const { dbRun, dbAll, dbGet } = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/records', async (req, res) => {
  try {
    const items = Array.isArray(req.body) ? req.body : [req.body];
    const results = [];
    for (const item of items) {
      const { type, category, amount, date, note } = item;
      if (!type || !category || !amount || !date) {
        return res.status(400).json({ error: '每条记录的 type、category、amount、date 均为必填' });
      }
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ error: 'type 只能是 income 或 expense' });
      }
      const result = await dbRun(
        'INSERT INTO records (type, category, amount, date, note) VALUES (?, ?, ?, ?, ?)',
        [type, category, amount, date, note || '']
      );
      results.push({ id: result.id, type, category, amount, date, note: note || '' });
    }
    res.status(201).json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/records', async (req, res) => {
  try {
    const { month, type, category } = req.query;
    const where = [];
    const params = [];
    if (month) { where.push("strftime('%Y-%m', date) = ?"); params.push(month); }
    if (type) { where.push('type = ?'); params.push(type); }
    if (category) { where.push('category = ?'); params.push(category); }
    let sql = 'SELECT * FROM records';
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY date DESC, id DESC';
    const rows = await dbAll(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/records/:id', async (req, res) => {
  try {
    const result = await dbRun('DELETE FROM records WHERE id = ?', [req.params.id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }
    res.json({ message: '删除成功' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stats/:month', async (req, res) => {
  try {
    const month = req.params.month;
    const incomeRow = await dbGet(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM records WHERE type = 'income' AND strftime('%Y-%m', date) = ?",
      [month]
    );
    const expenseRow = await dbGet(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM records WHERE type = 'expense' AND strftime('%Y-%m', date) = ?",
      [month]
    );
    const categoryRows = await dbAll(
      "SELECT category, SUM(amount) AS total FROM records WHERE type = 'expense' AND strftime('%Y-%m', date) = ? GROUP BY category ORDER BY total DESC",
      [month]
    );
    const totalIncome = incomeRow.total;
    const totalExpense = expenseRow.total;
    res.json({
      month,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      categoryRanking: categoryRows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`记账服务已启动: http://localhost:${PORT}`);
});
