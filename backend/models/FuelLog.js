import mongoose from 'mongoose';

const fuelLogSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Fuel fill date is required'],
      default: Date.now,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    fuelType: {
      type: String,
      enum: ['Diesel', 'CNG', 'Petrol'],
      required: true,
      default: 'Diesel',
    },
    kmSinceLastFill: {
      type: Number,
      default: 0,
      min: [0, 'Distance cannot be negative'],
    },
    quantity: {
      type: Number,
      required: [true, 'Fuel quantity (litres or kg) is required'],
      min: [0.01, 'Fuel quantity must be positive'],
    },
    unitRate: {
      type: Number,
      required: [true, 'Fuel rate is required'],
      min: [0, 'Fuel rate cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    calculatedMileage: {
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

fuelLogSchema.index({ vehicle: 1, date: -1 });

export default mongoose.model('FuelLog', fuelLogSchema);
