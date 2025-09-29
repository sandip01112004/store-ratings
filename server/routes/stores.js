const express = require('express');
const mongoose = require('mongoose');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

// list stores with optional search by name/address
router.get('/', async (req, res) => {
	const { q } = req.query;
	const filter = {};
	if (q) {
		const re = new RegExp(q, 'i');
		filter.$or = [{ name: re }, { address: re }];
	}
	const stores = await Store.find(filter).populate('owner', 'name email');

	// fetch ratings summary
	const storeIds = stores.map(s => s._id);
	const ratings = await Rating.aggregate([
		{ $match: { store: { $in: storeIds } } },
		{ $group: { _id: '$store', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
	]);
	const ratingMap = new Map(ratings.map(r => [r._id.toString(), r]));

	// if authenticated, fetch user's ratings
	let userRatings = new Map();
	if (req.user) {
		const urs = await Rating.find({ user: req.user._id, store: { $in: storeIds } });
		userRatings = new Map(urs.map(u => [u.store.toString(), u.rating]));
	}

		const out = stores.map(s => ({
			_id: s._id,
			name: s.name,
			address: s.address,
			owner: s.owner,
			averageRating: ratingMap.get(s._id.toString())?.avg || null,
			ratingsCount: ratingMap.get(s._id.toString())?.count || 0,
			userRating: userRatings.get(s._id.toString()) || null,
		}));
		res.json({ stores: out });
});

	// submit or update rating (path used by frontend)
	router.post('/:id/rating', async (req, res) => {
	if (!req.user) return res.status(401).json({ error: 'Login required' });
	const { id } = req.params;
	const { rating } = req.body;
	if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });
	if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid store id' });

	const store = await Store.findById(id);
	if (!store) return res.status(404).json({ error: 'Store not found' });

	const existing = await Rating.findOne({ store: id, user: req.user._id });
	if (existing) {
		existing.rating = rating;
		await existing.save();
		return res.json({ ok: true, rating: existing });
	}
	const created = await Rating.create({ store: id, user: req.user._id, rating });
	res.json({ ok: true, rating: created });
});

module.exports = router;
