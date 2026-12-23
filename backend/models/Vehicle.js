import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    vehicleId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: ['Bus', 'Van'],
      required: [true, 'Vehicle type is required'],
    },
    capacity: {
      type: Number,
      required: [true, 'Seating capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    fuelType: {
      type: String,
      enum: ['Diesel', 'CNG', 'Petrol', 'Electric'],
      required: [true, 'Fuel type is required'],
      default: 'Diesel',
    },
    mileage: {
      type: Number,
      required: [true, 'Mileage (km per litre/kg) is required'],
      min: [0.1, 'Mileage must be greater than zero'],
    },
    emiPerMonth: {
      type: Number,
      default: 0,
      min: 0,
    },
    insurancePerYear: {
      type: Number,
      default: 0,
      min: 0,
    },
    repairAndMaintenance: {
      type: Number,
      default: 0,
      min: 0,
    },
    tyreCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    tyreLife: {
      type: Number,
      default: 24,
      min: 1,
    },
    papersMonthlyFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Active', 'Maintenance', 'Inactive'],
      default: 'Active',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Vehicle', vehicleSchema);
