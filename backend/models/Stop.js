import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema(
  {
    stopId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: [true, 'Route reference is required'],
    },
    stopName: {
      type: String,
      required: [true, 'Stop name is required'],
      trim: true,
    },
    distanceFromSchoolKm: {
      type: Number,
      required: [true, 'Distance from school is required'],
      min: 0,
    },
    pickupTime: {
      type: String,
      default: '',
      trim: true,
    },
    dropTime: {
      type: String,
      default: '',
      trim: true,
    },
    sequenceOrder: {
      type: Number,
      default: 1,
      min: 1,
    },
    suggestedMonthlyFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

stopSchema.index({ route: 1, stopName: 1 }, { unique: true });

export default mongoose.model('Stop', stopSchema);
