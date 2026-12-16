import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    category: { type: String, enum: ['exterior', 'interior', 'other'], default: 'exterior' },
  },
  { _id: false, timestamps: true }
);

const carSchema = new mongoose.Schema(
  {
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      index: true,
    },
    model: {
      type: String,
      required: [true, 'Model is required'],
      trim: true,
    },
    variant: {
      type: String,
      required: [true, 'Variant is required'],
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    manufacturingYear: {
      type: Number,
      required: [true, 'Manufacturing year is required'],
      min: [1995, 'Manufacturing year seems too old'],
      max: [new Date().getFullYear() + 1, 'Invalid manufacturing year'],
      index: true,
    },
    registrationYear: {
      type: Number,
      min: [1995, 'Invalid registration year'],
      max: [new Date().getFullYear() + 1, 'Invalid registration year'],
    },
    price: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [10000, 'Price must be greater than 0'],
      index: true,
    },
    originalPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    fuelType: {
      type: String,
      required: [true, 'Fuel type is required'],
      enum: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'],
      index: true,
    },
    transmission: {
      type: String,
      required: [true, 'Transmission is required'],
      enum: ['Manual', 'Automatic'],
      index: true,
    },
    kilometersDriven: {
      type: Number,
      required: [true, 'Kilometers driven is required'],
      min: [0, 'Kilometers cannot be negative'],
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      trim: true,
    },
    ownership: {
      type: String,
      required: [true, 'Ownership info is required'],
      trim: true,
      default: '1st Owner',
    },
    bodyType: {
      type: String,
      enum: ['SUV', 'Sedan', 'Hatchback', 'MUV / MPV', 'Luxury', 'Coupe', 'EV', 'Other'],
      default: 'SUV',
    },
    seatingCapacity: {
      type: Number,
      min: 2,
      max: 10,
      default: 5,
    },
    engineCapacity: {
      type: String,
      trim: true,
      default: '',
    },
    insuranceType: {
      type: String,
      enum: ['Comprehensive', 'Zero Depreciation', 'Third Party', 'Expired'],
      default: 'Comprehensive',
    },
    insuranceValidTill: {
      type: String,
      trim: true,
      default: '',
    },
    tyreCondition: {
      type: String,
      enum: ['New (90%+)', 'Good (70-85%)', 'Average (50-70%)'],
      default: 'Good (70-85%)',
    },
    accidentalHistory: {
      type: String,
      enum: ['Non-Accidental', 'Minor Touch-up'],
      default: 'Non-Accidental',
    },
    serviceHistoryAvailable: {
      type: Boolean,
      default: true,
    },
    spareKeyAvailable: {
      type: Boolean,
      default: true,
    },
    warrantyAvailable: {
      type: Boolean,
      default: false,
    },
    warrantyDetails: {
      type: String,
      trim: true,
      default: '',
    },
    priceNegotiable: {
      type: Boolean,
      default: true,
    },
    financeAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    registrationNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
      select: false,
    },
    // Public-safe RTO fields for customers & full RTO management for owner
    rtoCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'DL-01',
      index: true,
    },
    rtoCity: {
      type: String,
      trim: true,
      default: 'New Delhi',
    },
    rtoState: {
      type: String,
      trim: true,
      default: 'Delhi',
    },
    rtoTransferAvailable: {
      type: Boolean,
      default: true,
    },
    rtoTransferStatus: {
      type: String,
      enum: ['included', 'extra_charges', 'noc_ready', 'pending'],
      default: 'included',
    },
    rtoChargesEstimate: {
      type: Number,
      min: 0,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    features: {
      type: [String],
      default: [],
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['available', 'sold', 'reserved'],
      default: 'available',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

function buildCarSlug(doc) {
  const base = [doc.manufacturingYear, doc.brand, doc.model, doc.variant]
    .filter(Boolean)
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const idSuffix = String(doc._id).slice(-6);
  return `${base || 'car'}-${idSuffix}`;
}

carSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.brand && this.model) {
    this.slug = buildCarSlug(this);
  }
  next();
});

carSchema.index({ status: 1, createdAt: -1 });
carSchema.index({ status: 1, price: 1 });
carSchema.index({ status: 1, brand: 1, price: 1 });
carSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });
carSchema.index({ status: 1, priceNegotiable: 1, createdAt: -1 });
carSchema.index({ brand: 'text', model: 'text', variant: 'text', rtoCode: 'text', rtoCity: 'text' });

const Car = mongoose.model('Car', carSchema);
export default Car;
