import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    await mongoose.connection.collection("productvariants").dropIndex("product_1_color_1_size_1");
    console.log("Index dropped");
  } catch (err) {
    console.log(err);
  }
  process.exit();
});
