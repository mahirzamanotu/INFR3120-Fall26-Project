// This file handles every request that starts with /api/listings.
// GET    /api/listings             all listings (anyone)
// GET    /api/listings/conditions  the list of allowed conditions (anyone)
// GET    /api/listings/:id         one listing (anyone)
// POST   /api/listings             create a listing (logged in)
// PUT    /api/listings/:id         update a listing (logged in, owner only)
// DELETE /api/listings/:id         delete a listing (logged in, owner only)

const express = require('express');
const mongoose = require('mongoose');

const { Listing, CONDITIONS } = require('../models/Listing');
const validateListing = require('../utils/validateListing');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// findListing gets one listing by its id, or sends a 404 if it does not exist.
// It returns null when it has already sent a response.
async function findListing(id, res) {
  // isValidObjectId stops the database from crashing on a badly formed id.
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ message: 'Listing not found.' });
    return null;
  }
  const listing = await Listing.findById(id);
  if (!listing) {
    res.status(404).json({ message: 'Listing not found.' });
    return null;
  }
  return listing;
}

// isOwner checks if the logged-in user posted this listing.
function isOwner(listing, req) {
  return listing.owner && String(listing.owner) === req.user.id;
}

// Get every listing, newest first.
router.get('/', async (req, res, next) => {
  try {
    // .populate swaps the owner id for that user's username,
    // so the front end can show who posted each item.
    const listings = await Listing.find()
      .sort({ createdAt: -1 })
      .populate('owner', 'username');
    res.json(listings);
  } catch (err) {
    next(err);
  }
});

// Get the list of conditions for the form dropdown.
// This route comes before "/:id", otherwise "conditions" would be read as an id.
router.get('/conditions', (req, res) => {
  res.json(CONDITIONS);
});

// Get one listing. The Edit page uses this to fill in the form.
router.get('/:id', async (req, res, next) => {
  try {
    const listing = await findListing(req.params.id, res);
    if (listing) res.json(listing);
  } catch (err) {
    next(err);
  }
});

// Create a listing. requireAuth runs first, so only logged-in users get here.
router.post('/', requireAuth, async (req, res, next) => {
  const { values, errors, isValid } = validateListing(req.body);
  if (!isValid) {
    return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  }

  try {
    // The owner and contact email come from the logged-in user,
    // not from the form, so nobody can post as someone else.
    const listing = await Listing.create({
      ...values,
      sellerEmail: req.user.email,
      owner: req.user.id
    });
    res.status(201).json(listing);
  } catch (err) {
    next(err);
  }
});

// Update a listing. Only its owner can do this.
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const listing = await findListing(req.params.id, res);
    if (!listing) return;

    // 403 means "you are logged in, but this is not yours".
    if (!isOwner(listing, req)) {
      return res.status(403).json({ message: 'You can only edit your own listings.' });
    }

    const { values, errors, isValid } = validateListing(req.body);
    if (!isValid) {
      return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
    }

    // Copy the new values onto the listing and save it.
    Object.assign(listing, values);
    await listing.save();
    res.json(listing);
  } catch (err) {
    next(err);
  }
});

// Delete a listing. Only its owner can do this.
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const listing = await findListing(req.params.id, res);
    if (!listing) return;

    if (!isOwner(listing, req)) {
      return res.status(403).json({ message: 'You can only delete your own listings.' });
    }

    await listing.deleteOne();
    // 204 means "done, nothing to send back".
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;