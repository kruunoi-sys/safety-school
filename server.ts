import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { initDb } from "./database/init.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const db = initDb();

  app.use(express.json());

  // API Routes
  app.get("/api/schools", (req, res) => {
    const schools = db.prepare("SELECT * FROM schools").all();
    res.json(schools);
  });

  app.post("/api/schools", (req, res) => {
    const { school_name, type, province, phone, email, latitude, longitude } = req.body;
    const info = db.prepare(`
      INSERT INTO schools (school_name, type, province, phone, email, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(school_name, type, province, phone, email, latitude, longitude);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/schools/:id", (req, res) => {
    const { id } = req.params;
    const { school_name, type, province, phone, email, latitude, longitude } = req.body;
    db.prepare(`
      UPDATE schools 
      SET school_name = ?, type = ?, province = ?, phone = ?, email = ?, latitude = ?, longitude = ?
      WHERE id = ?
    `).run(school_name, type, province, phone, email, latitude, longitude, id);
    res.json({ success: true });
  });

  app.delete("/api/schools/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM schools WHERE id = ?").run(id);
    // Also delete associated incidents
    db.prepare("DELETE FROM incidents WHERE school_id = ?").run(id);
    res.json({ success: true });
  });

  app.delete("/api/incidents/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM incidents WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/incidents", (req, res) => {
    const incidents = db.prepare(`
      SELECT i.*, s.school_name, s.province 
      FROM incidents i 
      JOIN schools s ON i.school_id = s.id
      ORDER BY i.incident_date DESC
    `).all();
    res.json(incidents);
  });

  app.post("/api/incidents", (req, res) => {
    const { school_id, category, subcategory, description, incident_date, image_url } = req.body;
    const info = db.prepare(`
      INSERT INTO incidents (school_id, category, subcategory, description, incident_date, status, image_url)
      VALUES (?, ?, ?, ?, ?, 'pending', ?)
    `).run(school_id, category, subcategory, description, incident_date, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/incidents/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.prepare("UPDATE incidents SET status = ? WHERE id = ?").run(status, id);
    res.json({ success: true });
  });

  app.get("/api/stats", (req, res) => {
    const totalSchools = db.prepare("SELECT COUNT(*) as count FROM schools").get() as any;
    const typeStats = db.prepare("SELECT type, COUNT(*) as count FROM schools GROUP BY type").all();
    const categoryStats = db.prepare("SELECT category, COUNT(*) as count FROM incidents GROUP BY category").all();
    const monthlyStats = db.prepare("SELECT strftime('%m', incident_date) as month, COUNT(*) as count FROM incidents GROUP BY month").all();
    
    res.json({
      totalSchools: totalSchools.count,
      typeStats,
      categoryStats,
      monthlyStats
    });
  });

  app.get("/api/news", (req, res) => {
    const news = db.prepare("SELECT * FROM news ORDER BY date DESC").all();
    res.json(news);
  });

  app.get("/api/documents", (req, res) => {
    const docs = db.prepare("SELECT * FROM documents ORDER BY date DESC").all();
    res.json(docs);
  });

  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password_hash = ?").get(username, password) as any;
    if (user) {
      res.json({ success: true, user: { id: user.id, name: user.name, role: user.role, school_id: user.school_id } });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
