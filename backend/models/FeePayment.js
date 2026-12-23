import mongoose from 'mongoose';

const feePaymentSchema = new mongoose.Schema(
  {
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    feeMonth: {
      type: String,
      required: [true, 'Fee month (YYYY-MM) is required'],
      match: [/^\d{4}-\d{2}$/, 'Fee month must be in YYYY-MM format'],
    },
    baseFee: {
      type: Number,
      required: true,
      min: 0,
    },
    secondChildDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    additionalCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    netFeeDue: {
      type: Number,
      required: true,
      min: 0,
    },
    amountPaid: {
      type: Number,
      required: true,
      min: [0, 'Payment amount cannot be negative'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentMode: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Unpaid'],
      default: 'Cash',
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

feePaymentSchema.index({ student: 1, feeMonth: 1 });

export default mongoose.model('FeePayment', feePaymentSchema);
