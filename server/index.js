import express from 'express';
import cors from 'cors';
import pg from 'pg';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new pg.Pool({ 
    connectionString: process.env.connection_string,
});
const JWT_SECRET = process.env.Access_Secret;

// Middleware: Authenticate
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        res.status(403).json({ error: 'Invalid Token' });
    }
};

// Middleware: Admin Only
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin only' });
    next();
};

// --- AUTH ROUTES ---
app.post('/api/register', async (req, res) => {
    const { email, password, profile_data } = req.body;
    try {
        // First user logic
        const userCount = await pool.query('SELECT COUNT(*) FROM users');
        const role = parseInt(userCount.rows[0].count) === 0 ? 'ADMIN' : 'USER';
        
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO users (email, password_hash, role, profile_data) VALUES ($1, $2, $3, $4) RETURNING id, email, role',
            [email, hash, role, profile_data || {}]
        );
        res.json(result.rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (user && await bcrypt.compare(password, user.password_hash)) {
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
        res.json({ token, user: { id: user.id, email: user.email, role: user.role, profile: user.profile_data } });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// --- DYNAMIC SCHEMA ROUTES ---
app.get('/api/schema', async (req, res) => {
    const result = await pool.query('SELECT * FROM schema_fields ORDER BY created_at ASC');
    res.json(result.rows);
});

app.post('/api/schema', authenticate, isAdmin, async (req, res) => {
    const { name, label, type, is_public } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO schema_fields (name, label, type, is_public) VALUES ($1, $2, $3, $4) RETURNING *',
            [name.toLowerCase().replace(/\s+/g, '_'), label, type, is_public ?? true]
        );
        res.json(result.rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- USER MANAGEMENT ROUTES ---
app.get('/api/users', authenticate, async (req, res) => {
    const isAdmin = req.user.role === 'ADMIN';
    // If admin, get full JSONB. If user, only get keys where is_public = true.
    // For simplicity in this demo, we fetch all and filter in JS (in prod, use Postgres JSON operators)
    const users = await pool.query('SELECT id, email, role, profile_data, created_at FROM users');
    const schema = await pool.query('SELECT name FROM schema_fields WHERE is_public = false');
    const hiddenFields = schema.rows.map(r => r.name);

    const filtered = users.rows.map(u => {
        if (!isAdmin && u.id !== req.user.id) {
            hiddenFields.forEach(field => delete u.profile_data[field]);
        }
        return u;
    });
    res.json(filtered);
});

app.put('/api/users/me', authenticate, async (req, res) => {
    const { profile_data } = req.body;
    const result = await pool.query(
        'UPDATE users SET profile_data = $1 WHERE id = $2 RETURNING id, profile_data',
        [profile_data, req.user.id]
    );
    res.json(result.rows[0]);
});

app.get('/api/analytics', authenticate, isAdmin, async (req, res) => {
    const total = await pool.query('SELECT COUNT(*) FROM users');
    const admins = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'ADMIN'");
    // Example of JSONB querying: Count users who filled out 'location'
    const filledProfiles = await pool.query("SELECT COUNT(*) FROM users WHERE profile_data ? 'full_name'");
    res.json({ total: total.rows[0].count, admins: admins.rows[0].count, filled_profiles: filledProfiles.rows[0].count });
});

app.listen(3000, () => console.log('Perfect Matrix Backend Running (3000)'));