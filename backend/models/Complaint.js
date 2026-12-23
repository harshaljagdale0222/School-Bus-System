import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    complaintNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Parent',
      default: null,
    },
    parentName: {
      type: String,
      required: [true, 'Parent name is required'],
      trim: true,
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    studentName: {
      type: String,
      trim: true,
      default: '',
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      default: null,
    },
    complaintDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    complaintType: {
      type: String,
      enum: ['Bus Delay', 'Driver Behavior', 'Fee Query', 'Safety', 'Route Change', 'Other'],
      default: 'Other',
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
    },
    actionTaken: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Closed'],
      default: 'Open',
    },
    closedDate: {
      type: Date,
      default: null,
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
