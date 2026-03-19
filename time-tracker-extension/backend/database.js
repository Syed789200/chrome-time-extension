const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor(dbPath) {
    this.db = new sqlite3.Database(path.join(__dirname, dbPath));
    this.init();
  }

  init() {
    this.db.serialize(() => {
      this.db.run(`CREATE TABLE IF NOT EXISTS time_data (
        site TEXT PRIMARY KEY,
        title TEXT,
        total_time INTEGER,
        last_visit INTEGER
      )`);
    });
  }

  async getTimeData(site) {
    return new Promise((resolve, reject) => {
      this.db.get('SELECT * FROM time_data WHERE site = ?', [site], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  async updateTimeData(site, data) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT OR REPLACE INTO time_data (site, title, total_time, last_visit)
         VALUES (?, ?, ?, ?)`,
        [site, data.title, data.totalTime, data.lastVisit],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  close() {
    this.db.close();
  }
}

module.exports = Database;
