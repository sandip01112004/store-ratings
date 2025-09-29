const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

const router = express.Router();
router.use(auth);

// admin-only
router.get('/dashboard', role('ADMIN'), async (req, res) => {
	const totalUsers = await User.countDocuments();
	const totalStores = await Store.countDocuments();
	const totalRatings = await Rating.countDocuments();
	res.json({ totalUsers, totalStores, totalRatings });
});

// list users with optional filters
router.get('/users', role('ADMIN'), async (req, res) => {
	const { q } = req.query;
	const filter = {};
	if (q) {
		const re = new RegExp(q, 'i');
		filter.$or = [{ name: re }, { email: re }, { address: re }];
	}
		const users = await User.find(filter).select('-password');
		res.json({ users });
});

// list stores
router.get('/stores', role('ADMIN'), async (req, res) => {
	const { q } = req.query;
	const filter = {};
	if (q) {
		const re = new RegExp(q, 'i');
		filter.$or = [{ name: re }, { email: re }, { address: re }];
	}
	const stores = await Store.find(filter).populate('owner', 'name email');
	// attach average rating
	const storeIds = stores.map(s => s._id);
	const ratings = await Rating.aggregate([
		{ $match: { store: { $in: storeIds } } },
		{ $group: { _id: '$store', avg: { $avg: '$rating' } } }
	]);
	const map = new Map(ratings.map(r => [r._id.toString(), r.avg]));
		const out = stores.map(s => ({ ...s.toObject(), rating: map.get(s._id.toString()) || null }));
		res.json({ stores: out });
});

	// create user (admin)
	router.post('/add-user', role('ADMIN'), async (req, res) => {
		const { name, email, password, address, role: userRole } = req.body;
		try {
			const exists = await User.findOne({ email });
			if (exists) return res.status(400).json({ error: 'Email in use' });
			// hash password
			const bcrypt = require('bcrypt');
			const hashed = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS || '10'));
			const created = await User.create({ name, email, password: hashed, address, role: userRole || 'USER' });
			res.json({ ok: true, user: { id: created._id, name: created.name, email: created.email, role: created.role } });
		} catch (err) {
			res.status(500).json({ error: err.message });
		}
	});

	// create store (admin)
	router.post('/add-store', role('ADMIN'), async (req, res) => {
		const { name, email, address, ownerId } = req.body;
		try {
			if (!name || name.length < 20 || name.length > 60) return res.status(400).json({ error: 'Name must be 20-60 chars' });
			if (!email) return res.status(400).json({ error: 'Email required' });
			const exists = await Store.findOne({ email });
			if (exists) return res.status(400).json({ error: 'Store email already in use' });
			const owner = await User.findById(ownerId);
			if (!owner || owner.role !== 'OWNER') return res.status(400).json({ error: 'OwnerId must be an OWNER user id' });
			const store = await Store.create({ name, email, address, owner: ownerId });
			res.json({ ok: true, store });
		} catch (err) {
			res.status(500).json({ error: err.message });
		}
	});

module.exports = router;

