const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function (req, res, next) {
	const auth = req.headers.authorization;
	if (!auth || !auth.startsWith('Bearer ')) return next();
	const token = auth.split(' ')[1];
	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_me');
		const user = await User.findById(payload.id).select('-password');
		if (user) req.user = user;
	} catch (err) {
		// invalid token - ignore and continue as unauthenticated
	}
	return next();
};
