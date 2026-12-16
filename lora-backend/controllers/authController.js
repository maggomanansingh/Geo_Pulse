const bcrypt = require('bcryptjs');
const User = require('../models/User');

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt };
}

async function signup(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Name, valid email and password (6+ chars) are required.' });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email: normalizedEmail, passwordHash });
  req.session.userId = user._id.toString();
  res.status(201).json({ success: true, user: safeUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
  req.session.userId = user._id.toString();
  res.json({ success: true, user: safeUser(user) });
}

async function me(req, res) {
  const user = await User.findById(req.session.userId);
  if (!user) return res.status(401).json({ success: false, message: 'Session expired.' });
  res.json({ success: true, user: safeUser(user) });
}

async function logout(req, res) {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ success: false, message: 'Could not log out.' });
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
}

module.exports = { signup, login, me, logout };
