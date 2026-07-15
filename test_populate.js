import mongoose from "mongoose";
import "./src/modules/master/models/MasterModels.js";
import "./src/modules/product/models/Product.js";
import "./src/modules/product/models/ProductVariant.js";
import { CMSRepository } from "./src/modules/cms/repositories/CMSRepository.js";
import { ProductRepository } from "./src/modules/product/repositories/ProductRepository.js";

const cmsRepo = new CMSRepository();
const prodRepo = new ProductRepository();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/aura_fashion");
  console.log("Connected to MongoDB");
  const rawSections = await cmsRepo.findHomepageSections({ isEnabled: true });
  console.log("Found sections:", rawSections.length);
  for (const s of rawSections) {
    if (s.sectionKey === "new-arrivals") {
      console.log("New Arrivals section found. Items:", s.content.items.length);
      for (const item of s.content.items) {
        if (item.product) {
          console.log("Product:", item.product.name, "ID:", item.product._id);
          const variants = await prodRepo.findVariantsByProductId(item.product._id);
          console.log("Variants found:", variants.length);
          const sectionObj = s.toObject();
          const plainItem = sectionObj.content.items.find(i => i._id.toString() === item._id.toString());
          plainItem.product.variants = variants;
          console.log("Plain item product variants count after assign:", plainItem.product.variants?.length);
        }
      }
    }
  }
  await mongoose.disconnect();
}
run().catch(console.error);
