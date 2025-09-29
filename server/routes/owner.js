const express = require('express');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

const router = express.Router();
router.use(auth);

// owner dashboard - list stores owned and ratings
router.get('/dashboard', role('OWNER'), async (req, res) => {
  const stores = await Store.find({ owner: req.user._id });
  const storeIds = stores.map(s => s._id);

  // aggregated averages per store
  const avgAgg = await Rating.aggregate([
    { $match: { store: { $in: storeIds } } },
    { $group: { _id: '$store', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  // detailed ratings with user info
  const detailed = await Rating.find({ store: { $in: storeIds } }).populate('user', 'name email');

  const map = new Map(avgAgg.map(r => [r._id.toString(), r]));
  const outStores = stores.map(s => ({ ...s.toObject(), avg: map.get(s._id.toString()) || null }));

  res.json({ stores: outStores, ratings: detailed, avg: avgAgg });
});

// owner creates a store
router.post('/stores', role('OWNER'), async (req, res) => {
  const { name, email, address } = req.body;
  try {
    if (!name || name.length < 20 || name.length > 60) return res.status(400).json({ error: 'Name must be 20-60 chars' });
    if (!email) return res.status(400).json({ error: 'Email required' });
    if (address && address.length > 400) return res.status(400).json({ error: 'Address too long' });
    const exists = await Store.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Store email already in use' });
    const store = await Store.create({ name, email, address, owner: req.user._id });
    res.json({ ok: true, store });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
