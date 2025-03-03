const mongoose = require('mongoose');

const Comment = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
  },
  date: {
    type: Date,
    default: Date.now
  }
});

Comment.index({ text: "text", authorId: 1, videoId: 1 });
Comment.set("toObject", {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    ret.date = ret.date.getTime();
  },
});

module.exports = mongoose.model('Comment', Comment);