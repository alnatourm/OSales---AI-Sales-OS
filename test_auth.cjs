const jwt = require('jsonwebtoken');
require('dotenv').config();

const token = jwt.sign(
  { uid: 'test-user', email: 'test@example.com', name: 'Test User' },
  process.env.JWT_SECRET || 'test-secret',
  { expiresIn: '1h' }
);
console.log(token);
