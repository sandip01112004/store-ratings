const express = require('express');
const jwt = require('jsonwebtoken');
const { hash, compare } = require('../utils/hash');
const User = require('../models/User');

const router = express.Router();

function signToken(user) {
	return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'change_me', { expiresIn: '7d' });
}

// signup (normal user)
// signup (normal user or owner)
router.post('/signup', async (req, res) => {
	const { name, email, password, address, role, adminCode } = req.body;
	try {
		const existing = await User.findOne({ email });
		if (existing) return res.status(400).json({ error: 'Email in use' });

		let chosenRole = 'USER';
		if (role === 'OWNER') chosenRole = 'OWNER';
		if (role === 'ADMIN') {
			const code = process.env.ADMIN_SIGNUP_CODE || 'letmein';
			if (!adminCode || adminCode !== code) return res.status(403).json({ error: 'Invalid admin signup code' });
			chosenRole = 'ADMIN';
		}

		const hashed = await hash(password);
		const user = await User.create({ name, email, password: hashed, address, role: chosenRole });
		const token = signToken(user);
		res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// login
router.post('/login', async (req, res) => {
	const { email, password } = req.body;
	try {
		const user = await User.findOne({ email });
		if (!user) return res.status(400).json({ error: 'Invalid credentials' });
		const ok = await compare(password, user.password);
		if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
		const token = signToken(user);
		res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// get current user
router.get('/me', async (req, res) => {
	// auth middleware isn't applied to this file, but the token is handled by global middleware in server.js
	// however here we'll extract token if present
	const jwt = require('jsonwebtoken');
	const token = (req.headers.authorization || '').split(' ')[1];
	if (!token) return res.status(401).json({ error: 'No token' });
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me');
		const user = await User.findById(payload.id).select('-password');
		if (!user) return res.status(404).json({ error: 'User not found' });
		res.json(user);
	} catch (err) {
		res.status(401).json({ error: 'Invalid token' });
	}
});

module.exports = router;

