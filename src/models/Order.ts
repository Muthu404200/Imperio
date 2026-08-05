import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItem {
  product?: mongoose.Types.ObjectId | string;
  name: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  image?: string;
}

export interface IOrderAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  customer?: mongoose.Types.ObjectId | string;
  shippingAddress: IOrderAddress;
  items: IOrderItem[];
  subtotal: number;
  tax?: number;
  shippingFee?: number;
  discount: number;
  couponApplied?: string;
  total: number;
  paymentStatus: "Pending" | "Paid" | "Failed";
  orderStatus: "Pending" | "Confirmed" | "Shipped" | "Delivered";
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  product: {
    type: Schema.Types.Mixed,
    ref: "Product",
  },
  name: {
    type: String,
    required: [true, "Product name is required in order item"],
  },
  price: {
    type: Number,
    required: [true, "Price is required in order item"],
    min: 0,
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required in order item"],
    min: 1,
  },
  selectedSize: {
    type: String,
    default: "Standard",
  },
  selectedColor: {
    type: String,
    default: "Default",
  },
  image: {
    type: String,
  },
});

const OrderAddressSchema = new Schema<IOrderAddress>({
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  country: { type: String, required: true },
});

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: [true, "Order number is required"],
      unique: true,
      index: true,
    },
    orderId: {
      type: String,
      required: [true, "Order ID is required"],
    },
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
    },
    shippingAddress: {
      type: OrderAddressSchema,
      required: [true, "Shipping address is required"],
    },
    items: {
      type: [OrderItemSchema],
      validate: {
        validator: function (val: IOrderItem[]) {
          return val && val.length > 0;
        },
        message: "Order must have at least one item",
      },
    },
    subtotal: {
      type: Number,
      required: [true, "Subtotal is required"],
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    couponApplied: {
      type: String,
      trim: true,
    },
    total: {
      type: Number,
      required: [true, "Total amount is required"],
      min: 0,
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },
    orderStatus: {
      type: String,
      required: true,
      enum: ["Pending", "Confirmed", "Shipped", "Delivered"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      required: true,
      default: "UPI",
    },
  },
  {
    timestamps: true,
  }
);


// Indexes for common query patterns
OrderSchema.index({ email: 1, createdAt: -1 }); // Customer order history lookups
OrderSchema.index({ orderStatus: 1, createdAt: -1 }); // Admin filtering by status
OrderSchema.index({ paymentStatus: 1 }); // Payment reconciliation queries
OrderSchema.index({ orderId: 1 }); // Legacy orderId lookups

export default mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
