import "./load-env";
import dbConnect from "../lib/mongodb";
import { Category, Product, Admin, Customer, Cart, Wishlist, Address, Review, Coupon, Order } from "../models";

async function test() {
  console.log("=== Imperio Database connection and schema verification ===");
  
  // Set local env if not loaded
  if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/imperio";
  }

  console.log("Connecting to MongoDB at:", process.env.MONGODB_URI);
  await dbConnect();
  console.log("Database connected successfully!\n");

  console.log("Checking Mongoose models compilation...");
  
  const models = [
    { name: "Admin", model: Admin },
    { name: "Customer", model: Customer },
    { name: "Category", model: Category },
    { name: "Product", model: Product },
    { name: "Cart", model: Cart },
    { name: "Wishlist", model: Wishlist },
    { name: "Address", model: Address },
    { name: "Review", model: Review },
    { name: "Coupon", model: Coupon },
    { name: "Order", model: Order }
  ];

  for (const m of models) {
    const count = await m.model.countDocuments();
    console.log(`- Model [${m.name}] compiled and queried. Count: ${count}`);
  }

  console.log("\nAll schemas validated and connected successfully!");
  process.exit(0);
}

test().catch((err) => {
  console.error("Verification script failed:", err);
  process.exit(1);
});
