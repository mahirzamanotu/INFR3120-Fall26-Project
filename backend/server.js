// This file sets up the CampusMarket API and starts the server.
// The API only sends and receives data (JSON). The Angular front end builds the pages.

// dotenv reads the settings in the .env file into process.env.
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectToDatabase = require('./config/db');
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');

const app = express();
const PORT = process.env.PORT || 3000;

// ----- CORS -----
// The front end runs on a different address, so the browser asks the API
// for permission first. CORS gives that permission, but only to these addresses.
// FRONTEND_URL can hold more than one address, separated by commas.
const allowedOrigins = ['http://localhost:4200'].concat(
  (process.env.FRONTEND_URL || '').split(',').map((url) => url.trim()).filter(Boolean)
);
app.use(cors({ origin: allowedOrigins }));

// This reads JSON sent by the front end and puts it in req.body.
app.use(express.json());

// ----- Routes -----
// A simple check that the API is running. Opening the API address shows this message.
app.get('/', (req, res) => {
  res.json({ message: 'CampusMarket API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);

// ----- Not found -----
// This runs when no route above matches the address.
app.use((req, res) => {
  res.status(404).json({ message: 'Not found.' });
});

// ----- Errors -----
// This runs when a route has a problem, like the database being unavailable.
// Express knows it handles errors because it has four parameters.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ----- Start -----
// Logins cannot work without a secret, so the API refuses to start without one.
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. It must be added to the .env file or the hosting settings.');
  process.exit(1);
}

// The API connects to the database first, then starts listening for requests.
connectToDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CampusMarket API is running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });