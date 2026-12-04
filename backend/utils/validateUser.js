// This file checks the Register and Login forms on the server.

// This pattern matches a simple email like name@example.com.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// clean turns missing values into an empty string and removes extra spaces.
const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// validateRegister checks the username, email and password for a new account.
function validateRegister(body = {}) {
  const values = {
    username: clean(body.username),
    email: clean(body.email).toLowerCase(),
    // Passwords are not trimmed, because spaces can be part of a password.
    password: typeof body.password === 'string' ? body.password : ''
  };
  const errors = {};

  if (values.username.length < 3 || values.username.length > 30) {
    errors.username = 'Username must be 3 to 30 characters.';
  }
  if (!EMAIL_PATTERN.test(values.email)) {
    errors.email = 'Enter a valid email, like name@example.com.';
  }
  if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return { values, errors, isValid: Object.keys(errors).length === 0 };
}

// validateLogin only checks that both fields were filled in.
function validateLogin(body = {}) {
  const values = {
    email: clean(body.email).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : ''
  };
  const errors = {};

  if (!values.email) errors.email = 'Email is required.';
  if (!values.password) errors.password = 'Password is required.';

  return { values, errors, isValid: Object.keys(errors).length === 0 };
}

module.exports = { validateRegister, validateLogin };