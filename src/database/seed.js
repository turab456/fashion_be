import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../modules/auth/models/User.js";
import models from "../modules/master/models/MasterModels.js";
import slugify from "../utils/slug.js";
import Product from "../modules/product/models/Product.js";
import ProductVariant from "../modules/product/models/ProductVariant.js";

// Load configurations
dotenv.config();

const seedDB = async () => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/aura_fashion";

  console.log("Seeder: Connecting to database...");
  await mongoose.connect(mongoURI);
  console.log("Seeder: Database connected successfully!");

  try {
    // 1. SEED SUPER ADMIN
    const adminEmail = "admin@aurafashion.com";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      console.log("Seeder: Registering default Super Admin...");
      await User.create({
        name: "Aura Super Admin",
        email: adminEmail,
        password: "adminpassword123", // Hashes automatically via User pre-save hook
        role: "super_admin",
        status: "active"
      });
      console.log("Seeder: Super Admin created: admin@aurafashion.com / adminpassword123");
    } else {
      console.log("Seeder: Super Admin already exists.");
    }

    // // 2. SEED SIMPLE MASTERS
    // console.log("Seeder: Clearing and Seeding Categories...");
    // await models.Category.deleteMany({});
    // const categorySeeds = ["Coats", "Knitwear", "Dresses", "Trousers", "Shirts"];
    // const categoryMap = {};
    // for (const name of categorySeeds) {
    //   const slug = slugify(name);
    //   const cat = await models.Category.create({
    //     name,
    //     slug,
    //     description: `Premium collection of luxury ${name.toLowerCase()}`
    //   });
    //   categoryMap[name] = cat._id;
    // }
    // console.log("Seeder: Categories seeded successfully.");

    // console.log("Seeder: Clearing and Seeding Subcategories...");
    // await models.Subcategory.deleteMany({});
    // const subcategorySeeds = [
    //   { name: "Trench Coats", parent: "Coats" },
    //   { name: "Woolen Overcoats", parent: "Coats" },
    //   { name: "Cashmere Knits", parent: "Knitwear" },
    //   { name: "Cardigans", parent: "Knitwear" },
    //   { name: "Midi Dresses", parent: "Dresses" },
    //   { name: "Tailored Trousers", parent: "Trousers" },
    //   { name: "Silk Blouses", parent: "Shirts" }
    // ];
    // const subcategoryMap = {};
    // for (const sub of subcategorySeeds) {
    //   const parentId = categoryMap[sub.parent];
    //   if (parentId) {
    //     const subcat = await models.Subcategory.create({
    //       category: parentId,
    //       name: sub.name,
    //       slug: slugify(sub.name),
    //       description: `Fine dynamic ${sub.name.toLowerCase()}`
    //     });
    //     subcategoryMap[sub.name] = subcat._id;
    //   }
    // }
    // console.log("Seeder: Subcategories seeded successfully.");

    // console.log("Seeder: Clearing and Seeding Brands...");
    // await models.Brand.deleteMany({});
    // const brandSeeds = ["Studio Aura", "Vance Edit", "Studio Atelier"];
    // const brandMap = {};
    // for (const name of brandSeeds) {
    //   const br = await models.Brand.create({
    //     name,
    //     slug: slugify(name),
    //     description: `Handcrafted collections from ${name}`
    //   });
    //   brandMap[name] = br._id;
    // }

    // console.log("Seeder: Clearing and Seeding Color Families & Colors...");
    // await models.ColorFamily.deleteMany({});
    // await models.Color.deleteMany({});
    // const colorFamilies = ["Black", "White", "Beige", "Grey", "Orange"];
    // const familyMap = {};
    // for (const name of colorFamilies) {
    //   const cf = await models.ColorFamily.create({ name, slug: slugify(name) });
    //   familyMap[name] = cf._id;
    // }

    // const colorSeeds = [
    //   { name: "Obsidian Black", hex: "#111111", family: "Black" },
    //   { name: "Slate Grey", hex: "#5E5E5E", family: "Grey" },
    //   { name: "Bone White", hex: "#FAFAF8", family: "White" },
    //   { name: "Warm Ochre", hex: "#8B6F47", family: "Orange" },
    //   { name: "Oatmeal", hex: "#D2B48C", family: "Beige" },
    //   { name: "Light Camel", hex: "#C19A6B", family: "Beige" }
    // ];
    // const colorMap = {};
    // for (const color of colorSeeds) {
    //   const familyId = familyMap[color.family];
    //   if (familyId) {
    //     const col = await models.Color.create({
    //       name: color.name,
    //       hex: color.hex,
    //       colorFamily: familyId
    //     });
    //     colorMap[color.name] = col._id;
    //   }
    // }

    // console.log("Seeder: Clearing and Seeding Sizes...");
    // await models.Size.deleteMany({});
    // const sizeSeeds = [
    //   { name: "XS", sortOrder: 1 },
    //   { name: "S", sortOrder: 2 },
    //   { name: "M", sortOrder: 3 },
    //   { name: "L", sortOrder: 4 },
    //   { name: "XL", sortOrder: 5 },
    //   { name: "34", sortOrder: 6 },
    //   { name: "36", sortOrder: 7 },
    //   { name: "38", sortOrder: 8 },
    //   { name: "40", sortOrder: 9 },
    //   { name: "42", sortOrder: 10 }
    // ];
    // const sizeMap = {};
    // for (const sz of sizeSeeds) {
    //   const s = await models.Size.create({
    //     name: sz.name,
    //     type: "Clothing",
    //     sortOrder: sz.sortOrder
    //   });
    //   sizeMap[sz.name] = s._id;
    // }

    // console.log("Seeder: Clearing and Seeding Taxes...");
    // await models.Tax.deleteMany({});
    // await models.Tax.create({
    //   name: "GST Apparel Standard",
    //   rate: 12,
    //   thresholdAmount: 1000,
    //   underThresholdRate: 5
    // });

    // console.log("Seeder: Clearing and Seeding Shipping zones...");
    // await models.ShippingZone.deleteMany({});
    // await models.ShippingMethod.deleteMany({});
    // const zone = await models.ShippingZone.create({
    //   name: "Domestic Zone",
    //   countries: ["IN", "US"]
    // });
    // await models.ShippingMethod.create({
    //   zone: zone._id,
    //   name: "Express Delivery",
    //   price: 150,
    //   minDays: 2,
    //   maxDays: 4
    // });

    // // 3. SEED PRODUCTS & VARIANTS
    // console.log("Seeder: Clearing and Seeding Products & Variants...");
    // await Product.deleteMany({});
    // await ProductVariant.deleteMany({});

    // const productSeeds = [
    //   {
    //     slug: "wool-trench",
    //     name: "Minimalist Wool-Cashmere Trench Coat",
    //     sku: "WOOL-TRENCH-BASE",
    //     brandName: "Studio Aura",
    //     categoryName: "Coats",
    //     subcategoryName: "Trench Coats",
    //     description: "An elegant, double-breasted trench coat tailored in a premium wool and cashmere blend. Designed with a clean silhouette, dropped shoulders, and a detachable belt for versatile styling. Offers exceptional warmth and a luxurious drape.",
    //     materials: "90% Virgin Wool, 10% Cashmere. Lining: 100% Viscose.",
    //     careInstructions: "Dry clean only. Iron on low heat. Do not wash or tumble dry.",
    //     washInstructions: "Dry clean only.",
    //     isNewArrival: true,
    //     isBestSeller: true,
    //     isFeatured: true,
    //     images: ["/assets/wool_coat_front.png", "/assets/wool_coat_back.png"],
    //     colors: ["Obsidian Black", "Slate Grey"],
    //     sizes: ["XS", "S", "M", "L", "XL"],
    //     price: 890,
    //     salePrice: 750
    //   },
    //   {
    //     slug: "linen-dress",
    //     name: "Asymmetrical Organic Linen Dress",
    //     sku: "LINEN-DRESS-BASE",
    //     brandName: "Vance Edit",
    //     categoryName: "Dresses",
    //     subcategoryName: "Midi Dresses",
    //     description: "Crafted from highly breathable organic linen, this dress features a subtle asymmetrical neckline and a beautifully draped wrap skirt. Cut for a relaxed yet refined fit, perfect for warm summer days and editorial styling.",
    //     materials: "100% Organic Linen.",
    //     careInstructions: "Hand wash cold or dry clean. Hang dry. Iron while slightly damp.",
    //     washInstructions: "Hand wash cold.",
    //     isNewArrival: true,
    //     isBestSeller: false,
    //     isFeatured: true,
    //     images: ["/assets/linen_dress_front.png", "/assets/linen_dress_back.png"],
    //     colors: ["Bone White", "Warm Ochre"],
    //     sizes: ["XS", "S", "M", "L"],
    //     price: 340,
    //     salePrice: null
    //   },
    //   {
    //     slug: "cashmere-knit",
    //     name: "Ribbed Cashmere Mock-Neck Knit",
    //     sku: "CASHMERE-KNIT-BASE",
    //     brandName: "Studio Atelier",
    //     categoryName: "Knitwear",
    //     subcategoryName: "Cashmere Knits",
    //     description: "An essential mock-neck sweater knitted from exceptionally soft, sustainably sourced cashmere. Feautring a premium heavy-ribbed finish, dropped shoulders, and relaxed cuffs. A timeless piece designed to last.",
    //     materials: "100% Grade-A Cashmere.",
    //     careInstructions: "Hand wash cold in cashmere wash. Reshape and dry flat. Store folded, never hung.",
    //     washInstructions: "Hand wash cold.",
    //     isNewArrival: false,
    //     isBestSeller: true,
    //     isFeatured: true,
    //     images: ["/assets/cashmere_knit_front.png", "/assets/cashmere_knit_back.png"],
    //     colors: ["Oatmeal", "Obsidian Black"],
    //     sizes: ["XS", "S", "M", "L", "XL"],
    //     price: 420,
    //     salePrice: null
    //   },
    //   {
    //     slug: "tailored-trousers",
    //     name: "Wide-Leg Tailored Linen Trousers",
    //     sku: "TAILORED-TROUSERS-BASE",
    //     brandName: "Vance Edit",
    //     categoryName: "Trousers",
    //     subcategoryName: "Tailored Trousers",
    //     description: "Sophisticated wide-leg trousers tailored from structured organic linen. Featuring a high-rise waist, single front pleats, and pressed creases. Designed to fall beautifully for an elongated silhouette.",
    //     materials: "100% Organic Linen. Pocket lining: 100% Cotton.",
    //     careInstructions: "Dry clean recommended. Iron on high heat with steam.",
    //     washInstructions: "Dry clean.",
    //     isNewArrival: false,
    //     isBestSeller: true,
    //     isFeatured: true,
    //     images: ["/assets/tailored_trousers_front.png", "/assets/tailored_trousers_back.png"],
    //     colors: ["Light Camel", "Slate Grey"],
    //     sizes: ["34", "36", "38", "40", "42"],
    //     price: 280,
    //     salePrice: 220
    //   },
    //   {
    //     slug: "silk-shirt",
    //     name: "Classic Silk Crepe Shirt",
    //     sku: "SILK-SHIRT-BASE",
    //     brandName: "Studio Aura",
    //     categoryName: "Shirts",
    //     subcategoryName: "Silk Blouses",
    //     description: "An elegant classic button-down shirt cut from premium sandwashed silk crepe de chine. Featuring a soft collar, single chest pocket, and a beautiful fluid silhouette that catches light elegantly.",
    //     materials: "100% Mulberry Silk.",
    //     careInstructions: "Hand wash cold with silk detergent or dry clean.",
    //     washInstructions: "Hand wash cold.",
    //     isNewArrival: true,
    //     isBestSeller: false,
    //     isFeatured: true,
    //     images: ["/assets/linen_dress_front.png", "/assets/linen_dress_back.png"],
    //     colors: ["Bone White", "Obsidian Black"],
    //     sizes: ["XS", "S", "M", "L"],
    //     price: 310,
    //     salePrice: null
    //   },
    //   {
    //     slug: "oversized-blazer",
    //     name: "Structured Wool Blazer",
    //     sku: "OVERSIZED-BLAZER-BASE",
    //     brandName: "Studio Atelier",
    //     categoryName: "Coats",
    //     subcategoryName: "Woolen Overcoats",
    //     description: "An oversized double-breasted blazer crafted from structured virgin wool. Features clean padded shoulders, peak lapels, and flap pockets. Fully lined for seamless layering.",
    //     materials: "100% Virgin Wool. Lining: 100% Cupro.",
    //     careInstructions: "Dry clean only. Medium iron. Do not steam excessively.",
    //     washInstructions: "Dry clean only.",
    //     isNewArrival: false,
    //     isBestSeller: false,
    //     isFeatured: true,
    //     images: ["/assets/wool_coat_front.png", "/assets/wool_coat_back.png"],
    //     colors: ["Obsidian Black", "Slate Grey"],
    //     sizes: ["34", "36", "38", "40", "42"],
    //     price: 590,
    //     salePrice: null
    //   }
    // ];

    // for (const p of productSeeds) {
    //   const brandId = brandMap[p.brandName];
    //   const categoryId = categoryMap[p.categoryName];
    //   const subcategoryId = subcategoryMap[p.subcategoryName];

    //   const product = await Product.create({
    //     name: p.name,
    //     slug: p.slug,
    //     sku: p.sku,
    //     brand: brandId,
    //     category: categoryId,
    //     subcategory: subcategoryId,
    //     description: p.description,
    //     materials: p.materials,
    //     careInstructions: p.careInstructions,
    //     washInstructions: p.washInstructions,
    //     isNewArrival: p.isNewArrival,
    //     isBestSeller: p.isBestSeller,
    //     isFeatured: p.isFeatured,
    //     status: "Active",
    //     images: p.images
    //   });

    //   // Seeding variants
    //   for (const colorName of p.colors) {
    //     const colorId = colorMap[colorName];
    //     for (const sizeName of p.sizes) {
    //       const sizeId = sizeMap[sizeName];
    //       const variantSku = `${p.sku}-${colorName.toUpperCase().replace(" ", "_")}-${sizeName}`;

    //       await ProductVariant.create({
    //         product: product._id,
    //         color: colorId,
    //         size: sizeId,
    //         sku: variantSku,
    //         prices: {
    //           mrp: p.price,
    //           sellingPrice: p.salePrice || p.price,
    //           offerPrice: p.salePrice || null,
    //           costPrice: Math.round(p.price * 0.45)
    //         },
    //         stock: 20,
    //         weight: 450,
    //         images: p.images,
    //         status: "Active"
    //       });
    //     }
    //   }
    // }
    // console.log("Seeder: Products and variants seeded successfully.");

    console.log("Seeder: Seeding completed successfully!");
  } catch (error) {
    console.error("Seeder error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Seeder: Database disconnected.");
  }
};

seedDB();

