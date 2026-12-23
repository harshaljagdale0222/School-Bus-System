import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema(
  {
    tripDate: {
      type: Date,
      required: [true, 'Trip date is required'],
      default: Date.now,
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: [true, 'Route is required'],
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    tripType: {
      type: String,
      enum: ['Morning Pickup', 'Afternoon Drop', 'Extra Trip'],
      required: true,
      default: 'Morning Pickup',
    },
    startOdometer: {
      type: Number,
      required: [true, 'Starting odometer reading is required'],
      min: [0, 'Odometer reading cannot be negative'],
    },
    endOdometer: {
      type: Number,
      required: [true, 'Ending odometer reading is required'],
      min: [0, 'Odometer reading cannot be negative'],
    },
    totalKilometres: {
      type: Number,
      required: true,
      min: 0,
    },
    childrenOnBoard: {
      type: Number,
      default: 0,
      min: 0,
    },
    delayMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    odometerWarning: {
      type: String,
      default: '',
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

tripSchema.index({ vehicle: 1, tripDate: -1 });

export default mongoose.model('Trip', tripSchema);
