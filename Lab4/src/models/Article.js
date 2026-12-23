const mongoose = require('mongoose');
const Author = require('./Author');
const { TOPICS, MAX_ILLUSTRATIONS } = require('../config/article.constants');

const illustrationSchema = new mongoose.Schema({
    url: {
        type: String,
        required: [true, 'Illustration url is required'],
        trim: true,
        maxlength: [500, 'Illustration url is too long'],
    },
    filename: {
        type: String,
        trim: true,
    },
    caption: {
        type: String,
        trim: true,
        maxlength: [200, 'Caption must be at most 200 characters'],
    },
});

illustrationSchema.set('toJSON', {
    virtuals: true,
    transform: (doc, ret) => {
        delete ret._id;
        return ret;
    },
});

const articleSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Author',
            required: [true, 'Author is required'],
            validate: {
                validator: async (id) => Boolean(await Author.exists({ _id: id })),
                message: 'Author {VALUE} does not exist',
            },
        },
        topic: {
            type: String,
            required: [true, 'Topic is required'],
            enum: {
                values: TOPICS,
                message: 'Topic "{VALUE}" is not supported',
            },
        },
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters'],
            maxlength: [200, 'Title must be at most 200 characters'],
        },
        content: {
            type: String,
            required: [true, 'Content is required'],
            trim: true,
            minlength: [20, 'Content must be at least 20 characters'],
            maxlength: [50000, 'Content is too long'],
        },
        illustrations: {
            type: [illustrationSchema],
            default: [],
            validate: {
                validator: (arr) => arr.length <= MAX_ILLUSTRATIONS,
                message: `At most ${MAX_ILLUSTRATIONS} illustrations are allowed`,
            },
        },
    },
    { timestamps: true }
);

articleSchema.index({ author: 1, createdAt: -1 });
articleSchema.index({ topic: 1 });

articleSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        delete ret._id;
        return ret;
    },
});

const Article = mongoose.model('Article', articleSchema);

module.exports = Article;