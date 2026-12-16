const Alert = require('../models/Alert');

async function listAlerts(req, res) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200);
  const alerts = await Alert.find({ userId: req.session.userId }).populate('transmitterId', 'name deviceId').populate('receiverId', 'name deviceId').sort({ timestamp: -1 }).limit(limit);
  res.json({ success: true, alerts });
}

async function acknowledge(req, res) {
  const alert = await Alert.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, { acknowledged: true }, { new: true });
  if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });
  res.json({ success: true, alert });
}

async function acknowledgeAll(req, res) {
  await Alert.updateMany({ userId: req.session.userId, acknowledged: false }, { $set: { acknowledged: true } });
  res.json({ success: true });
}

module.exports = { listAlerts, acknowledge, acknowledgeAll };
