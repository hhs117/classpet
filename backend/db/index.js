const { initDB, getDB: getRawDB, saveDB } = require('./init');

let initialized = false;
let initPromise = null;

async function ensureInit() {
  if (initialized) return;
  if (!initPromise) {
    initPromise = initDB().then(() => { initialized = true; });
  }
  await initPromise;
}

function flattenParams(params) {
  if (params.length === 1 && Array.isArray(params[0])) return params[0];
  return params;
}

function rowToObject(columns, row) {
  return Object.fromEntries(columns.map((c, i) => [c, row[i]]));
}

function createWrapper(sqlDb) {
  let inTransaction = false;

  const w = {
    run(sql, ...params) {
      sqlDb.run(sql, flattenParams(params));
      const lastInsertRowid = sqlDb.exec('SELECT last_insert_rowid()')[0]?.values[0][0] ?? 0;
      const changes = sqlDb.exec('SELECT changes()')[0]?.values[0][0] ?? 0;
      if (!inTransaction) saveDB();
      return { lastInsertRowid, changes };
    },

    get(sql, ...params) {
      const res = sqlDb.exec(sql, flattenParams(params));
      if (!res.length || !res[0].values.length) return undefined;
      return rowToObject(res[0].columns, res[0].values[0]);
    },

    all(sql, ...params) {
      const res = sqlDb.exec(sql, flattenParams(params));
      if (!res.length) return [];
      const { columns, values } = res[0];
      return values.map(row => rowToObject(columns, row));
    },

    prepare(sql) {
      return {
        run: (...args) => w.run(sql, ...args),
        get: (...args) => w.get(sql, ...args),
        all: (...args) => w.all(sql, ...args),
      };
    },

    // sql.js is synchronous — we just execute the function directly
    // The "transaction" wrapping is purely for atomicity semantics
    transaction(fn) {
      return (...args) => {
        if (inTransaction) {
          // Already in transaction — just execute
          return fn(...args);
        }
        inTransaction = true;
        sqlDb.run('BEGIN');
        try {
          const result = fn(...args);
          sqlDb.run('COMMIT');
          saveDB();
          inTransaction = false;
          return result;
        } catch (err) {
          try { sqlDb.run('ROLLBACK'); } catch {}
          inTransaction = false;
          throw err;
        }
      };
    },

    exec(sql) {
      return sqlDb.exec(sql);
    },

    pragma(str) {
      try { sqlDb.run(`PRAGMA ${str}`); } catch {}
    },
  };

  return w;
}

let wrapper = null;

function getDB() {
  if (!wrapper) {
    wrapper = createWrapper(getRawDB());
  }
  return wrapper;
}

module.exports = { ensureInit, getDB, saveDB };
