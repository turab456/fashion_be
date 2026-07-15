import mongoose from "mongoose";
import dotenv from "dotenv";
import ProductService from "./src/modules/product/services/ProductService.js";
import { ProductVariant } from "./src/modules/product/models/ProductVariant.js";
import { Product } from "./src/modules/product/models/Product.js";

dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    const v = await ProductVariant.findOne({ sku: "HOQ-TS-MD-VAR" });
    if (!v) { console.log("Variant not found"); process.exit(); }
    console.log("Variant Product ID:", v.product);
    
    await ProductService.syncProductImages(v.product);
    
    const p = await Product.findById(v.product);
    console.log("Product Images after sync:", p.images);
  } catch (err) {
    console.log("ERROR:", err);
  }
  process.exit();
});
