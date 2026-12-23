const { Schema, model } = require('mongoose');

const User = new Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    // Поле roles — це масив посилань на колекцію 'Role', яку ми створили вище.
    // Користувач може мати кілька ролей (наприклад, і USER, і ADMIN)
    roles: [{ type: String, ref: 'Role' }] 
});

module.exports = model('User', User);