const bcrypt = require("bcrypt");
const rounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);

exports.hash = (plain) => bcrypt.hash(plain, rounds);
exports.compare = (plain, hash) => bcrypt.compare(plain, hash);
