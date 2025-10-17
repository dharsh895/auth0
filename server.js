const path = require('path');
const express = require('express');
require('dotenv').config();
const { expressjwt: jwt } = require('express-jwt');
const jwksRsa = require('jwks-rsa');

const app = express();

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Auth0 JWT middleware
const checkJwt = jwt({
  secret: jwksRsa.expressJwtSecret({
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 5,
    jwksUri: `https://${process.env.AUTH0_DOMAIN}/.well-known/jwks.json`
  }),
  audience: process.env.AUTH0_AUDIENCE,
  issuer: `https://${process.env.AUTH0_DOMAIN}/`,
  algorithms: ['RS256']
});

// Public route
app.get('/public', (req, res) => {
  res.json({ message: 'Hello from a public endpoint! No token needed.' });
});

// Protected route
app.get('/private', checkJwt, (req, res) => {
  res.json({ message: 'Hello from a protected endpoint! You are authenticated.', user: req.auth });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
