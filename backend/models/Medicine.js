import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: true,
    trim: true
  },
  productName: {
    type: String,
    required: true,
    trim: true
  },
  potency: {
    type: String,
    default: null
  },
  productType: {
    type: String,
    required: true
  },
  category: {
    type: [String], // stored as array
    default: [],
    required: true
  },
  indications: {
    type: String,
    required: true,
    trim: true
  },
  packageSize: {
    type: String,
    required: true
  },
  mrp: {
    type: Number,   // supports decimal
    required: true
  },
  salePrice: {
    type: Number,   // supports decimal
    required: true
  },
  isBestSeller: {
    type: Boolean,
    default: false
  },
  images: {
    type: [String],
  },
  disease_category: {
    type: String,
    required: true,
    trim: true
  }
}, { timestamps: true });

const Medicine = mongoose.model("Medicine", medicineSchema);
export default Medicine;
