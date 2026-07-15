import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    const products = await mongoose.connection.collection("products").find({}).toArray();
    for (const p of products) {
      console.log(`Product: ${p.name}, images: ${JSON.stringify(p.images)}`);
    }
    const variants = await mongoose.connection.collection("productvariants").find({ isDeleted: false }).toArray();
    for (const v of variants) {
      console.log(`Variant SKU: ${v.sku}, images: ${JSON.stringify(v.images)}, showcase: ${v.showcase}`);
    }
  } catch (err) {
    console.log(err);
  }
  process.exit();
});
