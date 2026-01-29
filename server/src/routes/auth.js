const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const multer = require('multer');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const signToken = (user) => {
    const secret = process.env.JWT_SECRET || 'change_this_secret';
    return jwt.sign(
        { id: user.id, role: user.role },
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

const publicUser = (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    address: row.address,
    avatar: row.avatar,
    created_at: row.created_at,
    updated_at: row.updated_at
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
        cb(null, `avatar_${req.user.id}_${Date.now()}${safeExt}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype || !file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image uploads are allowed.'));
        }
        return cb(null, true);
    }
});

router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password, role, address } = req.body || {};

        if (!name || !password || (!email && !phone)) {
            return res.status(400).json({ message: 'Name, password, and email or phone are required.' });
        }

        if (email) {
            const [emailRows] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
            if (emailRows.length) {
                return res.status(409).json({ message: 'Email already in use.' });
            }
        }

        if (phone) {
            const [phoneRows] = await pool.execute('SELECT id FROM users WHERE phone = ? LIMIT 1', [phone]);
            if (phoneRows.length) {
                return res.status(409).json({ message: 'Phone already in use.' });
            }
        }

        const hashed = await bcrypt.hash(password, 10);
        const allowedRoles = ['customer', 'vendor', 'driver'];
        const userRole = allowedRoles.includes(role) ? role : 'customer';

        const [result] = await pool.execute(
            `INSERT INTO users (name, email, phone, password, role, address, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [name, email || null, phone || null, hashed, userRole, address || null]
        );

        const [rows] = await pool.execute(
            'SELECT id, name, email, role, phone, address, avatar, created_at, updated_at FROM users WHERE id = ?',
            [result.insertId]
        );

        const user = publicUser(rows[0]);
        const token = signToken(user);
        return res.json({ user, token });
    } catch (error) {
        return res.status(500).json({ message: 'Registration failed.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, phone, password } = req.body || {};

        if (!password || (!email && !phone)) {
            return res.status(400).json({ message: 'Email or phone and password are required.' });
        }

        const field = email ? 'email' : 'phone';
        const value = email || phone;

        const [rows] = await pool.execute(
            `SELECT id, name, email, role, phone, address, avatar, created_at, updated_at, password FROM users WHERE ${field} = ? LIMIT 1`,
            [value]
        );

        if (!rows.length) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const userRow = rows[0];
        const isValid = await bcrypt.compare(password, userRow.password);
        if (!isValid) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const user = publicUser(userRow);
        const token = signToken(user);
        return res.json({ user, token });
    } catch (error) {
        return res.status(500).json({ message: 'Login failed.' });
    }
});

router.get('/me', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, name, email, role, phone, address, avatar, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
            [req.user.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.json({ user: publicUser(rows[0]) });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load user.' });
    }
});

router.put('/me', authMiddleware, async (req, res) => {
    try {
        const { name, email, phone, address } = req.body || {};
        const [currentRows] = await pool.execute(
            'SELECT id, name, email, phone, address FROM users WHERE id = ? LIMIT 1',
            [req.user.id]
        );

        if (!currentRows.length) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const current = currentRows[0];
        const nextName = (name || '').trim() || current.name;
        if (!nextName) {
            return res.status(400).json({ message: 'Name is required.' });
        }

        const nextEmail = email !== undefined ? (email || '').trim() || null : current.email;
        const nextPhone = phone !== undefined ? (phone || '').trim() || null : current.phone;
        const nextAddress = address !== undefined ? (address || '').trim() || null : current.address;

        if (nextEmail) {
            const [emailRows] = await pool.execute(
                'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
                [nextEmail, req.user.id]
            );
            if (emailRows.length) {
                return res.status(409).json({ message: 'Email already in use.' });
            }
        }

        if (nextPhone) {
            const [phoneRows] = await pool.execute(
                'SELECT id FROM users WHERE phone = ? AND id <> ? LIMIT 1',
                [nextPhone, req.user.id]
            );
            if (phoneRows.length) {
                return res.status(409).json({ message: 'Phone already in use.' });
            }
        }

        const [updateResult] = await pool.execute(
            `UPDATE users
             SET name = ?, email = ?, phone = ?, address = ?, updated_at = NOW()
             WHERE id = ?`,
            [nextName, nextEmail, nextPhone, nextAddress, req.user.id]
        );
        const changed =
            nextName !== current.name ||
            nextEmail !== current.email ||
            nextPhone !== current.phone ||
            nextAddress !== current.address;
        if (changed && updateResult.affectedRows === 0) {
            return res.status(500).json({ message: 'Update failed. Please check database permissions or connection.' });
        }

        const [rows] = await pool.execute(
            'SELECT id, name, email, role, phone, address, avatar, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
            [req.user.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.json({ user: publicUser(rows[0]) });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update profile.' });
    }
});

router.post('/avatar', authMiddleware, (req, res) => {
    upload.single('avatar')(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'Upload failed.' });
        }

        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No file uploaded.' });
            }

            const avatarUrl = `/uploads/${req.file.filename}`;

            await pool.execute(
                `UPDATE users
                 SET avatar = ?, updated_at = NOW()
                 WHERE id = ?`,
                [avatarUrl, req.user.id]
            );

            const [rows] = await pool.execute(
                'SELECT id, name, email, role, phone, address, avatar, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
                [req.user.id]
            );

            if (!rows.length) {
                return res.status(404).json({ message: 'User not found.' });
            }

            return res.json({ user: publicUser(rows[0]) });
        } catch (error) {
            return res.status(500).json({ message: error.message || 'Failed to upload avatar.' });
        }
    });
});

module.exports = router;
