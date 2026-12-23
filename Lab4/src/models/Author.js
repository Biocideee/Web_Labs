const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const authorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [100, 'Name must be at most 100 characters'],
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true,
            maxlength: [200, 'Address must be at most 200 characters'],
        },
        login: {
            type: String,
            required: [true, 'Login is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[a-z0-9_]{3,30}$/, 'Login may contain only latin letters, digits and underlines (3-30 characters)'],
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
        },
        passwordHash: {
            type: String,
            required: [true, 'Password is required'],
            select: false,
        },
    },
    { timestamps: true }
);

authorSchema.virtual('password').set(function (value) {
    this._password = value;
});

authorSchema.pre('validate', async function () {
    if (this._password) {
        this.passwordHash = await bcrypt.hash(this._password, SALT_ROUNDS);
        this._password = undefined;
    }
});

authorSchema.virtual('articles', {
    ref: 'Article',
    localField: '_id',
    foreignField: 'author',
});

authorSchema.virtual('articlesCount', {
    ref: 'Article',
    localField: '_id',
    foreignField: 'author',
    count: true,
});

authorSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        delete ret.passwordHash;
        delete ret._id;
        return ret;
    },
});

authorSchema.methods.checkPassword = function (plain) {
    return bcrypt.compare(plain, this.passwordHash);
};

const Author = mongoose.model('Author', authorSchema);

module.exports = Author;