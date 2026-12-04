// This file describes what a listing looks like in the database.
// A listing is one item a student is selling.

const mongoose = require('mongoose');

// These are the only conditions an item can have.
// The validation uses this list, and the API sends it to the front end for the dropdown.
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const listingSchema = new mongoose.Schema(
  {
    // The name of the item, like "Calculus textbook".
    title: { type: String, required: true, trim: true, maxlength: 80 },

    // The asking price in dollars.
    price: { type: Number, required: true, min: 0, max: 10000 },

    // How used the item is. It must be one of the CONDITIONS above.
    condition: { type: String, required: true, enum: CONDITIONS },

    // More details about the item.
    description: { type: String, required: true, trim: true, maxlength: 500 },

    // The email buyers use to contact the seller.
    sellerEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 100 },

    // The user who posted the listing.
    // It stores that user's id, and "ref" says the id belongs to the User model.
    // Only this user is allowed to edit or delete the listing.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  // timestamps adds createdAt and updatedAt dates automatically.
  { timestamps: true }
);

const Listing = mongoose.model('Listing', listingSchema);

module.exports = { Listing, CONDITIONS };