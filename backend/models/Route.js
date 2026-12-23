import mongoose from 'mongoose';

const routeSchema = new mongoose.Schema(
  {
    routeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    routeName: {
      type: String,
      required: [true, 'Route name is required'],
      unique: true,
      trim: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    tripsPerDay: {
      type: Number,
      required: true,
      min: [1, 'Trips per day must be at least 1'],
      default: 2,
    },
    oneWayDistanceKm: {
      type: Number,
      required: true,
      min: [0.1, 'One-way distance must be positive'],
    },
    depotDistanceKm: {
      type: Number,
      default: 0,
      min: 0,
    },
    depotTripsPerDay: {
      type: Number,
      default: 2,
      min: 0,
    },
    schoolDaysPerMonth: {
      type: Number,
      default: 24,
      min: 1,
      max: 31,
    },
    dailyKilometres: {
      type: Number,
      default: 0,
    },
    monthlyKilometres: {
      type: Number,
      default: 0,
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

export default mongoose.model('Route', routeSchema);
