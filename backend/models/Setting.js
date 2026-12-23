import mongoose from 'mongoose';

const distanceSlabSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    minKm: { type: Number, required: true, min: 0 },
    maxKm: { type: Number, required: true, min: 0 },
    monthlyFee: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const settingSchema = new mongoose.Schema(
  {
    schoolName: {
      type: String,
      default: 'Sunshine Public School Transport',
      trim: true,
    },
    ownerName: {
      type: String,
      default: 'Transport Administrator',
      trim: true,
    },
    phone: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    gstNumber: { type: String, default: '', trim: true },
    schoolDaysPerMonth: { type: Number, default: 24, min: 1, max: 31 },
    feeDueDay: { type: Number, default: 10, min: 1, max: 28 },
    secondChildDiscountPercent: { type: Number, default: 15, min: 0, max: 100 },
    lateFeeAmount: { type: Number, default: 100, min: 0 },
    targetProfitMarginPercent: { type: Number, default: 20, min: 0, max: 200 },
    defaultFuelRates: {
      dieselRate: { type: Number, default: 92, min: 0 },
      cngRate: { type: Number, default: 78, min: 0 },
    },
    distanceSlabs: {
      type: [distanceSlabSchema],
      default: [
        { label: '0 - 3 km', minKm: 0, maxKm: 3, monthlyFee: 800 },
        { label: '3 - 6 km', minKm: 3, maxKm: 6, monthlyFee: 1100 },
        { label: '6 - 10 km', minKm: 6, maxKm: 10, monthlyFee: 1400 },
        { label: '10+ km', minKm: 10, maxKm: 25, monthlyFee: 1800 },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Setting', settingSchema);
