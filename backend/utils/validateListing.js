// This file checks listing data before anything is saved.
// The front end also checks the form, but anyone can send a request
// straight to the API, so the server checks every field again here.

const { CONDITIONS } = require('../models/Listing');

// clean turns missing values into an empty string and removes extra spaces.
// String(...) also handles numbers, since the price arrives as a number.
const clean = (value) => (value === undefined || value === null ? '' : String(value).trim());

// validateListing returns the cleaned values and a list of error messages.
// If the errors object is empty, the listing is valid.
function validateListing(body = {}) {
  const values = {
    title: clean(body.title),
    price: clean(body.price),
    condition: clean(body.condition),
    description: clean(body.description)
  };

  // Each problem is saved under the name of the field it belongs to.
  const errors = {};

  // The title must be between 3 and 80 characters.
  if (!values.title) {
    errors.title = 'Item name is required.';
  } else if (values.title.length < 3 || values.title.length > 80) {
    errors.title = 'Item name must be 3 to 80 characters.';
  }

  // The price must be a number from 0 to 10,000.
  const price = Number(values.price);
  if (values.price === '') {
    errors.price = 'Price is required.';
  } else if (Number.isNaN(price) || price < 0 || price > 10000) {
    errors.price = 'Price must be a number from 0 to 10,000.';
  }

  // The condition must be one of the options in the list.
  if (!CONDITIONS.includes(values.condition)) {
    errors.condition = 'Choose a condition from the list.';
  }

  // The description must be between 10 and 500 characters.
  if (!values.description) {
    errors.description = 'Description is required.';
  } else if (values.description.length < 10 || values.description.length > 500) {
    errors.description = 'Description must be 10 to 500 characters.';
  }

  // The price is saved as a number, not as text.
  values.price = price;

  return { values, errors, isValid: Object.keys(errors).length === 0 };
}

module.exports = validateListing;