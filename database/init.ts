import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'database.sqlite');

// Ensure database directory exists if we were using a subfolder, 
// but here we just use root for simplicity in this environment.

export function initDb() {
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS schools (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      school_name TEXT NOT NULL,
      province TEXT NOT NULL,
      type TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      phone TEXT,
      email TEXT
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      school_id INTEGER,
      category TEXT NOT NULL,
      subcategory TEXT,
      description TEXT,
      incident_date TEXT,
      status TEXT DEFAULT 'pending',
      image_url TEXT,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      school_id INTEGER,
      FOREIGN KEY (school_id) REFERENCES schools(id)
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image TEXT,
      content TEXT,
      date TEXT
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      file_url TEXT,
      date TEXT
    );
  `);

  // Seed data if empty
  const schoolCount = db.prepare('SELECT COUNT(*) as count FROM schools').get() as { count: number };
  if (schoolCount.count === 0) {
    const insertSchool = db.prepare('INSERT INTO schools (school_name, province, type, latitude, longitude, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?)');
    
    const schools = [
      ['โรงเรียนสอนคนตาบอดกรุงเทพ', 'กรุงเทพมหานคร', 'โรงเรียนเฉพาะความพิการ', 13.7563, 100.5018, '02-246-0070', 'blind@school.ac.th'],
      ['ศูนย์การศึกษาพิเศษ ส่วนกลาง', 'กรุงเทพมหานคร', 'ศูนย์การศึกษาพิเศษ', 13.7800, 100.5400, '02-245-4696', 'special@school.ac.th'],
      ['โรงเรียนราชประชานุเคราะห์ ๑', 'กระบี่', 'โรงเรียนการศึกษาสงเคราะห์', 8.0863, 98.9063, '075-611-111', 'rpk1@school.ac.th'],
      ['โรงเรียนศรีสังวาลย์เชียงใหม่', 'เชียงใหม่', 'โรงเรียนเฉพาะความพิการ', 18.7883, 98.9853, '053-211-111', 'srisangwan@school.ac.th'],
      ['ศูนย์การศึกษาพิเศษ เขตการศึกษา ๑', 'นครปฐม', 'ศูนย์การศึกษาพิเศษ', 13.8140, 100.0373, '034-251-111', 'special1@school.ac.th']
    ];

    for (const s of schools) {
      insertSchool.run(...s);
    }

    const insertUser = db.prepare('INSERT INTO users (name, role, username, password_hash, school_id) VALUES (?, ?, ?, ?, ?)');
    // Passwords are plain for demo, in real app use bcrypt
    insertUser.run('Admin Central', 'Admin Central', 'admin', 'admin123', null);
    insertUser.run('School User', 'School User', 'school', 'school123', 1);

    const insertNews = db.prepare('INSERT INTO news (title, image, content, date) VALUES (?, ?, ?, ?)');
    insertNews.run('ประกาศมาตรการความปลอดภัยช่วงฤดูร้อน', 'https://picsum.photos/seed/safety1/800/400', 'รายละเอียดมาตรการความปลอดภัย...', '2024-03-10');
    insertNews.run('อบรมการปฐมพยาบาลเบื้องต้น', 'https://picsum.photos/seed/safety2/800/400', 'โครงการอบรมบุคลากร...', '2024-03-05');

    const insertDoc = db.prepare('INSERT INTO documents (title, file_url, date) VALUES (?, ?, ?)');
    insertDoc.run('คู่มือสถานศึกษาปลอดภัย 2567', '#', '2024-01-15');
    insertDoc.run('แบบฟอร์มรายงานเหตุฉุกเฉิน', '#', '2024-02-01');

    const insertIncident = db.prepare('INSERT INTO incidents (school_id, category, subcategory, description, incident_date, status) VALUES (?, ?, ?, ?, ?, ?)');
    insertIncident.run(1, 'ภัยที่เกิดจากอุบัติเหตุ', 'ลื่นล้ม', 'นักเรียนลื่นล้มบริเวณทางเดิน', '2024-03-11', 'pending');
    insertIncident.run(3, 'ภัยที่เกิดจากการใช้ความรุนแรงของมนุษย์', 'ทะเลาะวิวาท', 'นักเรียนทะเลาะวิวาทหลังเลิกเรียน', '2024-03-08', 'resolved');
    insertIncident.run(2, 'ภัยที่เกิดจากการถูกละเมิดสิทธิ์', 'การลงโทษเกินกว่าเหตุ', 'ครูลงโทษนักเรียนรุนแรงเกินไป', '2024-03-05', 'pending');
    insertIncident.run(4, 'ภัยที่เกิดจากผลกระทบทางสุขภาวะทางกายและจิตใจ', 'ความเครียดสะสม', 'นักเรียนมีภาวะซึมเศร้าจากการเรียน', '2024-03-01', 'resolved');
  }

  return db;
}
