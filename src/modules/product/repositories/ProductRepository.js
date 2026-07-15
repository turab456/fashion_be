import Product from "../models/Product.js";
import ProductVariant from "../models/ProductVariant.js";
import Attribute from "../models/Attribute.js";
import ProductAttributeValue from "../models/ProductAttributeValue.js";

export class ProductRepository {
  async createProduct(productData) {
    return await Product.create(productData);
  }

  async findProductBySlug(slug) {
    return await Product.findOne({ slug, isDeleted: false })
      .populate("brand")
      .populate("category")
      .populate("subcategory")
      .populate("collectionRef");
  }

  async findProductById(id) {
    return await Product.findById(id)
      .populate("brand")
      .populate("category")
      .populate("subcategory")
      .populate("collectionRef");
  }

  async updateProduct(id, updateData) {
    return await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });
  }

  async softDeleteProduct(id) {
    const product = await Product.findById(id);
    if (product) {
      const timestamp = Date.now();
      product.isDeleted = true;
      product.deletedAt = new Date();
      product.sku = `${product.sku}-DELETED-${timestamp}`;
      product.slug = `${product.slug}-DELETED-${timestamp}`;
      await product.save();

      // Cascade soft delete to all its variants and free their SKUs
      const variants = await ProductVariant.find({ product: id });
      for (const v of variants) {
        v.isDeleted = true;
        v.deletedAt = new Date();
        v.sku = `${v.sku}-DELETED-${timestamp}`;
        await v.save();
      }
    }
    return product;
  }

  async createVariant(variantData) {
    return await ProductVariant.create(variantData);
  }

  async findVariantsByProductId(productId) {
    return await ProductVariant.find({ product: productId, isDeleted: false })
      .populate({ path: "color", populate: { path: "colorFamily" } })
      .populate("size");
  }

  async findVariantById(id) {
    return await ProductVariant.findById(id)
      .populate({ path: "color", populate: { path: "colorFamily" } })
      .populate("size");
  }

  async updateVariant(id, updateData) {
    return await ProductVariant.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });
  }

  async softDeleteVariant(id) {
    const variant = await ProductVariant.findById(id);
    if (variant) {
      variant.isDeleted = true;
      variant.deletedAt = new Date();
      variant.sku = `${variant.sku}-DELETED-${Date.now()}`;
      await variant.save();
    }
    return variant;
  }

  async createAttributeValue(productAttrData) {
    return await ProductAttributeValue.create(productAttrData);
  }

  async findAttributeValuesByProductId(productId) {
    return await ProductAttributeValue.find({ product: productId })
      .populate("attribute");
  }

  async deleteAttributeValuesByProductId(productId) {
    return await ProductAttributeValue.deleteMany({ product: productId });
  }

  // CORE SEARCH ENGINE
  async queryCatalog(filters, options) {
    const { page = 1, limit = 12, sort = "newest" } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // 1. Build product filters
    const productQuery = { isDeleted: false };
    if (filters.status && filters.status !== "all") {
      productQuery.status = filters.status;
    } else if (!filters.status) {
      productQuery.status = "Active";
    }

    if (filters.category) productQuery.category = filters.category;
    if (filters.subcategory) productQuery.subcategory = filters.subcategory;
    if (filters.brand) productQuery.brand = filters.brand;
    if (filters.collectionRef) productQuery.collectionRef = filters.collectionRef;

    // Direct marketing tags filter
    if (filters.isFeatured) productQuery.isFeatured = true;
    if (filters.isTrending) productQuery.isTrending = true;
    if (filters.isBestSeller) productQuery.isBestSeller = true;
    if (filters.isNewArrival) productQuery.isNewArrival = true;
    if (filters.isRecommended) productQuery.isRecommended = true;
    if (filters.isEditorsPick) productQuery.isEditorsPick = true;

    // Search keywords (regex search)
    if (filters.q) {
      productQuery.$or = [
        { name: { $regex: filters.q, $options: "i" } },
        { searchKeywords: { $regex: filters.q, $options: "i" } },
        { tags: { $regex: filters.q, $options: "i" } }
      ];
    }

    // 2. Fetch matched variant filters (size, color, price range)
    const variantQuery = { isDeleted: false, status: "Active" };
    let hasVariantFilters = false;

    if (filters.colors && filters.colors.length > 0) {
      variantQuery.color = { $in: filters.colors };
      hasVariantFilters = true;
    }

    if (filters.sizes && filters.sizes.length > 0) {
      variantQuery.size = { $in: filters.sizes };
      hasVariantFilters = true;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      variantQuery["prices.sellingPrice"] = {};
      if (filters.minPrice !== undefined) {
        variantQuery["prices.sellingPrice"].$gte = parseFloat(filters.minPrice);
      }
      if (filters.maxPrice !== undefined) {
        variantQuery["prices.sellingPrice"].$lte = parseFloat(filters.maxPrice);
      }
      hasVariantFilters = true;
    }

    if (hasVariantFilters) {
      const matchedVariants = await ProductVariant.find(variantQuery).select("product");
      const matchedProductIds = [...new Set(matchedVariants.map(v => v.product.toString()))];
      
      // Intersect with existing productQuery filter
      productQuery._id = { $in: matchedProductIds };
    }

    // 3. Dynamic Attribute Value Filtering
    // e.g. filters.attributes = { "Transparency": "Opaque", "Stretch": "Rigid" }
    if (filters.attributes && Object.keys(filters.attributes).length > 0) {
      let attributeMatchedProductIds = null;

      for (const [attrName, attrVal] of Object.entries(filters.attributes)) {
        // Resolve attribute ID first
        const attribute = await Attribute.findOne({ name: attrName, isDeleted: false });
        if (attribute) {
          const attrValMatches = await ProductAttributeValue.find({
            attribute: attribute._id,
            value: attrVal
          }).select("product");

          const matchingIds = attrValMatches.map(m => m.product.toString());

          if (attributeMatchedProductIds === null) {
            attributeMatchedProductIds = matchingIds;
          } else {
            // Intersection
            attributeMatchedProductIds = attributeMatchedProductIds.filter(id => matchingIds.includes(id));
          }
        }
      }

      if (attributeMatchedProductIds !== null) {
        if (productQuery._id) {
          // Double intersect with variant matches
          const existingMatches = Array.isArray(productQuery._id.$in) ? productQuery._id.$in : [productQuery._id];
          productQuery._id = { $in: existingMatches.filter(id => attributeMatchedProductIds.includes(id)) };
        } else {
          productQuery._id = { $in: attributeMatchedProductIds };
        }
      }
    }

    // 4. Resolve sorting parameters
    let sortOption = { createdAt: -1 }; // default newest
    if (sort === "newest") sortOption = { createdAt: -1 };
    if (sort === "popularity") sortOption = { isFeatured: -1, isTrending: -1, createdAt: -1 };

    // Price sort requires fetching all target products first since prices are nested in subdocuments.
    // However, to keep it highly optimized, we'll sort the products first.
    // If sorting by price, we aggregate:
    let productsList;
    let totalItems;

    if (sort === "price-low" || sort === "price-high") {
      const priceSortDirection = sort === "price-low" ? 1 : -1;
      
      const aggregationStages = [
        { $match: productQuery },
        // Lookup variants
        {
          $lookup: {
            from: "productvariants",
            let: { productId: "$_id" },
            pipeline: [
              { $match: { $expr: { $and: [{ $eq: ["$product", "$$productId"] }, { $eq: ["$isDeleted", false] }] } } },
              { $sort: { "prices.sellingPrice": 1 } },
              { $limit: 1 }
            ],
            as: "cheapestVariant"
          }
        },
        // Unwind to get the price
        { $unwind: { path: "$cheapestVariant", preserveNullAndEmptyArrays: true } },
        { $sort: { "cheapestVariant.prices.sellingPrice": priceSortDirection, createdAt: -1 } }
      ];

      const countAgg = await Product.aggregate([...aggregationStages, { $count: "count" }]);
      totalItems = countAgg[0]?.count || 0;

      const results = await Product.aggregate([
        ...aggregationStages,
        { $skip: skip },
        { $limit: parseInt(limit) }
      ]);
      
      // Rehydrate mongoose models manually or populate
      const rehydratedIds = results.map(r => r._id);
      productsList = await Product.find({ _id: { $in: rehydratedIds } })
        .populate("brand")
        .populate("category")
        .populate("subcategory");

      // Sort productsList according to aggregation results
      productsList.sort((a, b) => rehydratedIds.indexOf(a._id) - rehydratedIds.indexOf(b._id));
    } else {
      totalItems = await Product.countDocuments(productQuery);
      productsList = await Product.find(productQuery)
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .populate("brand")
        .populate("category")
        .populate("subcategory");
    }

    return {
      products: productsList,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems,
        totalPages: Math.ceil(totalItems / limit)
      }
    };
  }
}

export default new ProductRepository();
