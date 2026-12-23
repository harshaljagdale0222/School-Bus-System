import mongoose from 'mongoose';

const staffAttendanceSchema = new mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Staff member is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    dutyType: {
      type: String,
      enum: ['Regular', 'Half Day', 'Special Duty', 'Off'],
      default: 'Regular',
    },
    status: {
      type: String,
      enum: ['P', 'A', 'H', 'L'],
      required: [true, 'Attendance status (P/A/H/L) is required'],
      default: 'P',
    },
    overtimeHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraTrips: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

staffAttendanceSchema.index({ staff: 1, date: 1 }, { unique: true });

export default mongoose.model('StaffAttendance', staffAttendanceSchema);
