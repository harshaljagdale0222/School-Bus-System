import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    staffId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Staff name is required'],
      trim: true,
    },
    role: {
      type: String,
      enum: ['Driver', 'Attendant'],
      required: [true, 'Role is required'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    licenseNumber: {
      type: String,
      trim: true,
      default: '',
    },
    assignedVehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    payType: {
      type: String,
      enum: ['Monthly', 'Daily'],
      default: 'Monthly',
    },
    monthlySalary: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    advanceTaken: {
      type: Number,
      min: 0,
      default: 0,
    },
    advanceDate: {
      type: String,
      default: '',
    },
    advanceHistory: [
      {
        amount: { type: Number, required: true, min: 0 },
        date: { type: String, required: true },
        mode: { type: String, default: 'Cash' },
      },
    ],
    dailyWage: {
      type: Number,
      min: 0,
      default: 0,
    },
    overtimeRatePerHour: {
      type: Number,
      min: 0,
      default: 100,
    },
    extraTripRate: {
      type: Number,
      min: 0,
      default: 150,
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Staff', staffSchema);
