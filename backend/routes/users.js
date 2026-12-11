
const { makeCrudRouter } = require('../utils/crud');

// User CRUD routes
module.exports = makeCrudRouter({
  table: 'labcare_user',
  pk: 'user_id',
  label: 'User',
  alias: 'user',
  required: ['name', 'email'],
});
