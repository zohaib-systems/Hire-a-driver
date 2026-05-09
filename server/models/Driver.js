const mongoose = require('mongoose');

const DriverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  carType: { type: String },
  carIcon: { type: String },
  photoUrl: { type: String },
  hired: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Driver', DriverSchema);
