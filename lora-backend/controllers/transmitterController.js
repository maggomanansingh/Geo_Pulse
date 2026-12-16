const mongoose = require('mongoose');
const Transmitter = require('../models/Transmitter');
const Receiver = require('../models/Receiver');

async function createTransmitter(req, res) {
  const { name, deviceId, receiverId, geofenceEnabled = true } = req.body;
  if (!name || !deviceId || !receiverId) return res.status(400).json({ success: false, message: 'Name, deviceId and receiverId are required.' });
  const receiver = await Receiver.findOne({ _id: receiverId, userId: req.session.userId });
  if (!receiver) return res.status(404).json({ success: false, message: 'Receiver not found for this user.' });
  try {
    const transmitter = await Transmitter.create({ userId: req.session.userId, receiverId, name, deviceId, geofenceEnabled });
    res.status(201).json({ success: true, transmitter });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'This transmitter deviceId is already registered to your account.' });
    throw error;
  }
}

async function listTransmitters(req, res) {
  const transmitters = await Transmitter.find({ userId: req.session.userId }).populate('receiverId', 'name deviceId latitude longitude geofenceRadiusKm isOnline').sort({ createdAt: -1 });
  res.json({ success: true, transmitters });
}

async function getTransmitter(req, res) {
  const transmitter = await Transmitter.findOne({ _id: req.params.id, userId: req.session.userId }).populate('receiverId', 'name deviceId latitude longitude geofenceRadiusKm isOnline');
  if (!transmitter) return res.status(404).json({ success: false, message: 'Transmitter not found.' });
  res.json({ success: true, transmitter });
}

async function updateTransmitter(req, res) {
  const allowed = ['name', 'receiverId', 'isActive', 'geofenceEnabled', 'geofenceRadiusKm'];
  const update = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if (update.receiverId) {
    const receiver = await Receiver.findOne({ _id: update.receiverId, userId: req.session.userId });
    if (!receiver) return res.status(404).json({ success: false, message: 'Receiver not found for this user.' });
  }
  const transmitter = await Transmitter.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, update, { new: true, runValidators: true });
  if (!transmitter) return res.status(404).json({ success: false, message: 'Transmitter not found.' });
  res.json({ success: true, transmitter });
}

async function deleteTransmitter(req, res) {
  const transmitter = await Transmitter.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
  if (!transmitter) return res.status(404).json({ success: false, message: 'Transmitter not found.' });
  res.json({ success: true });
}

module.exports = { createTransmitter, listTransmitters, getTransmitter, updateTransmitter, deleteTransmitter };
