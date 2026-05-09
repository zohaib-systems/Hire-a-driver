const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const { randomUUID } = require('crypto');
const multer = require('multer');
const { storage } = require('../services/cloudinary');

const upload = multer({ storage });

function getStore(req) {
  if (!req.app.locals.drivers) {
    req.app.locals.drivers = [];
  }

  return req.app.locals.drivers;
}

function isDbReady(req) {
  return Boolean(req.app.locals.dbReady);
}

function getPayload(req) {
  return {
    name: req.body.name || '',
    phone: req.body.phone || '',
    address: req.body.address || '',
    carType: req.body.carType || '',
    carIcon: req.body.carIcon || '',
    photoUrl: req.file?.path || req.body.photoUrl || '',
    hired: req.body.hired === 'true' || req.body.hired === true
  };
}

// GET /api/drivers
router.get('/', async (req, res) => {
  try {
    const phone = String(req.query.phone || '').trim();
    if (!isDbReady(req)) {
      const list = [...getStore(req)].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(phone ? list.filter(item => item.phone === phone) : list);
    }

    const query = phone ? { phone } : {};
    const list = await Driver.find(query).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/drivers
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const payload = getPayload(req);

    if (!isDbReady(req)) {
      const now = new Date().toISOString();
      const driver = {
        _id: randomUUID(),
        ...payload,
        createdAt: now,
        updatedAt: now
      };

      getStore(req).unshift(driver);
      return res.status(201).json(driver);
    }

    const d = new Driver(payload);
    await d.save();
    res.status(201).json(d);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/drivers/:id
router.get('/:id', async (req, res) => {
  try {
    if (!isDbReady(req)) {
      const driver = getStore(req).find(item => item._id === req.params.id);
      if (!driver) return res.status(404).json({ error: 'Not found' });
      return res.json(driver);
    }

    const d = await Driver.findById(req.params.id);
    if (!d) return res.status(404).json({ error: 'Not found' });
    res.json(d);
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// PUT /api/drivers/:id
router.put('/:id', async (req, res) => {
  try {
    if (!isDbReady(req)) {
      const store = getStore(req);
      const index = store.findIndex(item => item._id === req.params.id);
      if (index === -1) return res.status(404).json({ error: 'Not found' });

      const updated = {
        ...store[index],
        ...req.body,
        updatedAt: new Date().toISOString()
      };
      store[index] = updated;
      return res.json(updated);
    }

    const d = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!d) return res.status(404).json({ error: 'Not found' });
    res.json(d);
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

// PUT /api/drivers/:id/card
router.put('/:id/card', upload.single('photo'), async (req, res) => {
  try {
    const payload = getPayload(req);

    if (!isDbReady(req)) {
      const store = getStore(req);
      const index = store.findIndex(item => item._id === req.params.id);
      if (index === -1) return res.status(404).json({ error: 'Not found' });

      const updated = {
        ...store[index],
        ...payload,
        updatedAt: new Date().toISOString()
      };
      store[index] = updated;
      return res.json(updated);
    }

    const d = await Driver.findByIdAndUpdate(req.params.id, payload, { new: true });
    if (!d) return res.status(404).json({ error: 'Not found' });
    res.json(d);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/drivers/:id
router.delete('/:id', async (req, res) => {
  try {
    if (!isDbReady(req)) {
      const store = getStore(req);
      const index = store.findIndex(item => item._id === req.params.id);
      if (index === -1) return res.status(404).json({ error: 'Not found' });
      store.splice(index, 1);
      return res.json({ success: true });
    }

    const d = await Driver.findByIdAndDelete(req.params.id);
    if (!d) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Invalid id' });
  }
});

module.exports = router;
