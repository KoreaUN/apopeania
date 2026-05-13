import * as SQLite from 'expo-sqlite';

let db = null;

const getDatabase = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('expenses.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount INTEGER NOT NULL,
        category TEXT NOT NULL,
        memo TEXT DEFAULT '',
        date TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
    `);
  }
  return db;
};

export const addExpense = async (amount, category, memo, date) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO expenses (amount, category, memo, date) VALUES (?, ?, ?, ?)',
    [amount, category, memo || '', date]
  );
  return result;
};

export const getExpenses = async () => {
  const database = await getDatabase();
  return await database.getAllAsync(
    'SELECT * FROM expenses ORDER BY date DESC, created_at DESC'
  );
};

export const deleteExpense = async (id) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
};

export const getMonthlyTotal = async (year, month) => {
  const database = await getDatabase();
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  const result = await database.getFirstAsync(
    'SELECT SUM(amount) as total FROM expenses WHERE date LIKE ?',
    [`${monthStr}%`]
  );
  return result?.total || 0;
};
