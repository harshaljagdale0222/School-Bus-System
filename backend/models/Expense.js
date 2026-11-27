import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    type: {
      type: String,
      enum: ['Expense', 'Income'],
      default: 'Expense',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      default: null,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be positive'],
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer'],
      default: 'Cash',
    },
    reference: {
      type: String,
      trim: true,
      default: '',
    },
    // Tracks origin so P&L never double-counts FuelLog, MaintenanceLog, or StaffPayment entries
    sourceModule: {
      type: String,
      enum: ['Direct', 'EMI', 'Insurance', 'Papers', 'Other'],
      default: 'Direct',
    },
    isSampleData: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1, type: 1 });

export default mongoose.model('Expense', expenseSchema);
