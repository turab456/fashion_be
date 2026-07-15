import mongoose from "mongoose";
import dotenv from "dotenv";
import models from "./src/modules/master/models/MasterModels.js";
import slugify from "./src/utils/slug.js";

dotenv.config();

const seedColorFamilies = async () => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/aura_fashion";

  console.log("Connecting to database...");
  await mongoose.connect(mongoURI);
  console.log("Connected.");

  const colorFamilies = [
    "Black", "White", "Beige", "Grey", "Orange", 
    "Red", "Blue", "Green", "Yellow", "Pink", 
    "Purple", "Brown", "Navy", "Olive", "Maroon"
  ];
  
  let added = 0;
  for (const name of colorFamilies) {
    const slug = slugify(name);
    const existing = await models.ColorFamily.findOne({ slug });
    if (!existing) {
      await models.ColorFamily.create({ name, slug });
      console.log(`Created color family: ${name}`);
      added++;
    } else {
      console.log(`Color family already exists: ${name}`);
    }
  }

  console.log(`Finished seeding. Added ${added} new color families.`);
  await mongoose.disconnect();
  console.log("Disconnected.");
};

seedColorFamilies().catch(console.error);
