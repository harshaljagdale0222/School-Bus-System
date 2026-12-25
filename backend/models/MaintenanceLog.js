import mongoose from 'mongoose';

const maintenanceLogSchema = new mongoose.Schema(
  {
    serviceDate: {
      type: Date,
      required: [true, 'Service date is required'],
      default: Date.now,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Maintenance description is required'],
      trim: true,
    },
    cost: {
      type: Number,
      required: [true, 'Service cost is required'],
      min: [0, 'Cost cannot be negative'],
    },
    nextServiceDate: {
      type: Date,
      default: null,
    },
    vendor: {
      type: String,
      trim: true,
      default: '',
    },
    billDocument: {
      type: String,
      default: '',
    },
    billFileName: {
      type: String,
      default: '',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

maintenanceLogSchema.index({ vehicle: 1, nextServiceDate: 1 });

export default mongoose.model('MaintenanceLog', maintenanceLogSchema);
