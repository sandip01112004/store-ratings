module.exports = function (required) {
	return function (req, res, next) {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
		if (Array.isArray(required)) {
			if (!required.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
		} else if (req.user.role !== required) {
			return res.status(403).json({ error: 'Forbidden' });
		}
		next();
	};
};

