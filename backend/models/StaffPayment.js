import mongoose from 'mongoose';

const staffPaymentSchema = new mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Staff member is required'],
    },
    payMonth: {
      type: String,
      required: [true, 'Pay month (YYYY-MM) is required'],
      match: [/^\d{4}-\d{2}$/, 'Pay month must be in YYYY-MM format'],
    },
    paymentType: {
      type: String,
      enum: ['Salary', 'Advance'],
      default: 'Salary',
    },
    baseSalary: {
      type: Number,
      default: 0,
      min: 0,
    },
    overtimeAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraTripAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    advanceDeducted: {
      type: Number,
      default: 0,
      min: 0,
    },
    grossPay: {
      type: Number,
      default: 0,
      min: 0,
    },
    paidAmount: {
      type: Number,
      required: true,
      min: [0, 'Paid amount cannot be negative'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer'],
      default: 'Bank Transfer',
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

staffPaymentSchema.index({ staff: 1, payMonth: 1 });

export default mongoose.model('StaffPayment', staffPaymentSchema);
