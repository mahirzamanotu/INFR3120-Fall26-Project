// This middleware protects routes that need a logged-in user.
// It runs before the route. If the user is not logged in, the route never runs.

const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  // The front end sends the login token in a header like:
  //   Authorization: Bearer <token>
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  // No token means the user is not logged in.
  // 401 is the status code for "you need to log in".
  if (!token) {
    return res.status(401).json({ message: 'You need to log in first.' });
  }

  try {
    // jwt.verify checks the token was made by our server with our secret,
    // and that it has not expired. It returns the data stored inside it.
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // The user's id and name are attached to the request,
    // so the route knows who is making the request.
    req.user = { id: payload.id, username: payload.username, email: payload.email };
    next();
  } catch (err) {
    // A fake, changed or expired token ends up here.
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}

module.exports = requireAuth;