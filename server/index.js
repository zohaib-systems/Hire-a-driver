require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const driversRouter = require('./routes/drivers');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/hireadriver';

app.use(cors());
app.use(express.json());

app.use('/api/drivers', driversRouter);

let serverStarted = false;

function startServer() {
  if (serverStarted) return;
  serverStarted = true;
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
}

async function start() {
  try {
    await mongoose.connect(MONGO, { serverSelectionTimeoutMS: 3000 });
    console.log('MongoDB connected');
    app.locals.dbReady = true;
    startServer();
  } catch (err) {
    console.warn('MongoDB unavailable, starting with in-memory data store.');
    console.warn(err.message);
    app.locals.dbReady = false;
    app.locals.drivers = [];
    startServer();
  }
}

start();
