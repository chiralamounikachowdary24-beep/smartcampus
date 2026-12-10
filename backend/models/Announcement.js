const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['general', 'academic', 'exam', 'event', 'urgent', 'placement'],
      default: 'general',
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetAudience: {
      type: String,
      enum: ['ALL', 'STUDENT', 'FACULTY'],
      default: 'ALL',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    attachment: {
      type: String,
      default: '',
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: 'announcements',
  }
);

announcementSchema.index({ title: 'text', content: 'text' });
announcementSchema.index({ category: 1, priority: 1, publishedAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);
