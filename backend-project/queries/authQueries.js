const findByUsername = 'SELECT * FROM Users WHERE username = ?';

const createUser = 'INSERT INTO Users (username, password) VALUES (?, ?)';

module.exports = {
  findByUsername,
  createUser
};
