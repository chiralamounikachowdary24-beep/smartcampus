const mongoose = require('mongoose');

const complaintResponseSchema = new mongoose.Schema(
  {
    responderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    responderRole: {
      type: String,
      enum: ['ADMIN', 'FACULTY', 'STUDENT'],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subject: {
      type: String,
      required: [true, 'Complaint subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['academic', 'infrastructure', 'hostel', 'transport', 'it_support', 'other'],
      default: 'other',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    responses: {
      type: [complaintResponseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'complaints',
  }
);

complaintSchema.index({ studentId: 1, status: 1 });
complaintSchema.index({ status: 1, priority: 1, createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
