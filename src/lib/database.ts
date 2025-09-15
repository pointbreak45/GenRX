import Database from 'better-sqlite3';
import path from 'path';
import { Medicine, UserHistory, Store } from '@/types';

const dbPath = path.join(process.cwd(), 'data', 'genrx.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database tables
export function initializeDatabase() {
  // Medicines table
  db.exec(`
    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_name TEXT NOT NULL,
      generic_name TEXT NOT NULL,
      strength TEXT NOT NULL,
      form TEXT NOT NULL,
      jan_aushadhi_price REAL NOT NULL,
      sample_branded_price REAL NOT NULL,
      sources TEXT NOT NULL,
      notes TEXT,
      interactions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // User history table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      query_text TEXT NOT NULL,
      detected_items TEXT NOT NULL,
      saved BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Stores table
  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      phone TEXT,
      type TEXT NOT NULL CHECK (type IN ('jan_aushadhi', 'pharmacy')),
      stock TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create indexes for better performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_medicines_brand_name ON medicines(brand_name);
    CREATE INDEX IF NOT EXISTS idx_medicines_generic_name ON medicines(generic_name);
    CREATE INDEX IF NOT EXISTS idx_stores_location ON stores(latitude, longitude);
  `);
}

// Medicine operations
export const medicineQueries = {
  insert: db.prepare(`
    INSERT INTO medicines (brand_name, generic_name, strength, form, jan_aushadhi_price, sample_branded_price, sources, notes, interactions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  
  findByBrandName: db.prepare(`
    SELECT * FROM medicines WHERE brand_name LIKE ? ORDER BY brand_name
  `),
  
  findByGenericName: db.prepare(`
    SELECT * FROM medicines WHERE generic_name LIKE ? ORDER BY generic_name
  `),
  
  findAll: db.prepare(`
    SELECT * FROM medicines ORDER BY brand_name
  `),
  
  searchByName: db.prepare(`
    SELECT * FROM medicines 
    WHERE brand_name LIKE ? OR generic_name LIKE ? 
    ORDER BY brand_name
  `)
};

// User history operations
export const historyQueries = {
  insert: db.prepare(`
    INSERT INTO user_history (user_id, query_text, detected_items, saved)
    VALUES (?, ?, ?, ?)
  `),
  
  findByUserId: db.prepare(`
    SELECT * FROM user_history WHERE user_id = ? ORDER BY created_at DESC
  `)
};

// Store operations
export const storeQueries = {
  insert: db.prepare(`
    INSERT INTO stores (name, address, latitude, longitude, phone, type, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  
  findNearby: db.prepare(`
    SELECT *, 
           (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
           cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
           sin(radians(latitude)))) AS distance
    FROM stores 
    HAVING distance < ? 
    ORDER BY distance
    LIMIT ?
  `)
};

export default db;