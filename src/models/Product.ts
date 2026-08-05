import mongoose, { Schema, Document } from "mongoose";

export interface IProductImage {
  secure_url: string;
  public_id: string;
}

export interface IProduct {
  name: string;
  slug: string;
  description: string;
  category: mongoose.Types.ObjectId | string; // Reference to Category
  brand?: string;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  stock: number;
  soldOut: boolean;
  status: "Available" | "Sold Out";
  images: IProductImage[];
  tags: string[];
  sizes: string[];
  colors: string[];
  features: string[];
  featured: boolean;
  isTrending: boolean;
  isNew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>({
  secure_url: { type: String, required: true },
  public_id: { type: String, required: true },
});

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Product slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    category: {
      type: Schema.Types.Mixed,
      required: [true, "Product category is required"],
    },
    brand: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    originalPrice: {
      type: Number,
      min: [0, "Original price cannot be negative"],
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
    },
    stock: {
      type: Number,
      required: [true, "Stock level is required"],
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    soldOut: {
      type: Boolean,
      required: true,
      default: false,
    },
    status: {
      type: String,
      required: true,
      enum: ["Available", "Sold Out"],
      default: "Available",
    },
    images: {
      type: [ProductImageSchema],
      validate: {
        validator: function (val: IProductImage[]) {
          return Array.isArray(val) && val.length > 0;
        },
        message: "Product must have at least one image",
      },
    },
    tags: [String],
    sizes: [String],
    colors: [String],
    features: [String],
    featured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isNew: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    suppressReservedKeysWarning: true,
  }
);

// Indexes for query performance & text search
ProductSchema.index({ name: "text", description: "text" });
ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ status: 1, createdAt: -1 });
ProductSchema.index({ isTrending: 1, featured: 1 });

// Auto-update availability based on stock level or admin override before save
ProductSchema.pre("save", function (this: any) {
  if (this.stock === 0) {
    this.soldOut = true;
    this.status = "Sold Out";
  } else {
    if (this.soldOut) {
      this.status = "Sold Out";
    } else {
      this.status = "Available";
    }
  }
});

export default mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

