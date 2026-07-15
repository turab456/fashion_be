import ProductRepository from "../repositories/ProductRepository.js";
import AppError from "../../../utils/AppError.js";
import slugify from "../../../utils/slug.js";
import models from "../../master/models/MasterModels.js";
import Attribute from "../models/Attribute.js";

export class ProductService {
  async createProduct(productData, attributePairs = {}) {
    const { name, sku, brand, category, subcategory, collectionRef } = productData;

    // 1. Verify master references exist and are active
    const brandExists = await models.Brand.findOne({ _id: brand, status: "Active", isDeleted: false });
    if (!brandExists) throw new AppError("Invalid or inactive Brand ID", 400);

    const catExists = await models.Category.findOne({ _id: category, status: "Active", isDeleted: false });
    if (!catExists) throw new AppError("Invalid or inactive Category ID", 400);

    const subExists = await models.Subcategory.findOne({ _id: subcategory, status: "Active", isDeleted: false });
    if (!subExists) throw new AppError("Invalid or inactive Subcategory ID", 400);

    if (collectionRef) {
      const colExists = await models.Collection.findOne({ _id: collectionRef, status: "Active", isDeleted: false });
      if (!colExists) throw new AppError("Invalid or inactive Collection ID", 400);
    }

    // 2. Validate SKU and Slug uniqueness
    const slug = slugify(name);
    const existingSlug = await ProductRepository.findProductBySlug(slug);
    if (existingSlug) {
      throw new AppError("A product with that name/slug already exists", 400);
    }

    const baseProduct = await ProductRepository.createProduct({
      ...productData,
      status: "Draft", // Always force Draft status on product creation
      slug
    });

    // 3. Process dynamic attributes engine
    // e.g. attributePairs = { "Transparency": "Opaque", "Stretch": "Rigid" }
    if (attributePairs && Object.keys(attributePairs).length > 0) {
      for (const [attrName, attrValue] of Object.entries(attributePairs)) {
        // Resolve attribute metadata
        const attribute = await Attribute.findOne({ name: attrName, isDeleted: false });
        if (!attribute) {
          throw new AppError(`Dynamic attribute '${attrName}' is not registered`, 400);
        }

        // Verify category restriction
        if (!attribute.categories.includes(category)) {
          throw new AppError(`Attribute '${attrName}' is not allowed for category '${catExists.name}'`, 400);
        }

        // Verify value constraint
        if (!attribute.values.includes(attrValue)) {
          throw new AppError(`Value '${attrValue}' is not supported for attribute '${attrName}' (Options: ${attribute.values.join(", ")})`, 400);
        }

        // Save mapping
        await ProductRepository.createAttributeValue({
          product: baseProduct._id,
          attribute: attribute._id,
          value: attrValue
        });
      }
    }

    return await this.getProductById(baseProduct._id);
  }

  async syncProductImages(productId) {
    const variants = await ProductRepository.findVariantsByProductId(productId);
    const activeVariants = (variants || []).filter(v => !v.isDeleted);
    
    let showcaseImages = [];
    const showcased = activeVariants.filter(v => v.showcase);
    if (showcased.length > 0) {
      showcased.forEach(v => {
        if (v.images && v.images.length > 0) {
          showcaseImages.push(...v.images);
        }
      });
    }
    
    if (showcaseImages.length === 0 && activeVariants.length > 0) {
      const firstVar = activeVariants[0];
      if (firstVar && firstVar.images && firstVar.images.length > 0) {
        showcaseImages = [...firstVar.images];
      }
    }
    
    showcaseImages = Array.from(new Set(showcaseImages));
    
    if (showcaseImages.length > 0) {
      await ProductRepository.updateProduct(productId, { images: showcaseImages });
    }
  }

  async createVariant(productId, variantData) {
    const { color, size, sku, prices, stock, weight } = variantData;

    // 1. Verify parent product exists
    const product = await ProductRepository.findProductById(productId);
    if (!product) throw new AppError("Parent product not found", 404);

    // 2. Verify color and size lookup values
    const colorExists = await models.Color.findOne({ _id: color, status: "Active", isDeleted: false });
    if (!colorExists) throw new AppError("Invalid or inactive Color ID", 400);

    const sizeExists = await models.Size.findOne({ _id: size, status: "Active", isDeleted: false });
    if (!sizeExists) throw new AppError("Invalid or inactive Size ID", 400);

    // 3. Generate structured variant SKU if not provided
    // Pattern: [ProductSKU]-[ColorHEX]-[SizeName]
    const generatedSKU = sku ? sku.trim().toUpperCase() : `${product.sku}-${colorExists.hex.replace("#", "")}-${sizeExists.name}`.toUpperCase();

    const mrpPrice = product.price || 350;
    const sellPrice = product.salePrice !== undefined && product.salePrice !== null ? product.salePrice : mrpPrice;
    const costPrice = Math.round(sellPrice * 0.45);
    const offerPrice = product.salePrice !== undefined && product.salePrice !== null ? product.salePrice : null;

    const finalPrices = {
      mrp: mrpPrice,
      sellingPrice: sellPrice,
      costPrice: costPrice,
      offerPrice: offerPrice,
      gstPercentage: prices?.gstPercentage || 12
    };

    const variant = await ProductRepository.createVariant({
      ...variantData,
      prices: finalPrices,
      product: productId,
      sku: generatedSKU,
      showcase: variantData.showcase || false
    });

    // Synchronize parent product showcase images
    await this.syncProductImages(productId);

    const vObj = variant.toObject ? variant.toObject() : variant;
    vObj.price = vObj.prices?.sellingPrice || vObj.prices?.mrp || 0;
    return vObj;
  }

  async getProductById(id) {
    const product = await ProductRepository.findProductById(id);
    if (!product) throw new AppError("Product not found", 404);

    const variants = await ProductRepository.findVariantsByProductId(id);
    const attributes = await ProductRepository.findAttributeValuesByProductId(id);

    const productObj = product.toObject();
    productObj.variants = variants.map(v => {
      const vObj = v.toObject ? v.toObject() : v;
      vObj.price = vObj.prices?.sellingPrice || vObj.prices?.mrp || 0;
      return vObj;
    });
    productObj.price = product.price || 350;
    productObj.salePrice = product.salePrice || null;
    productObj.attributes = attributes.map(a => ({
      name: a.attribute.name,
      value: a.value
    }));

    return productObj;
  }

  async getProductBySlug(slug) {
    const product = await ProductRepository.findProductBySlug(slug);
    if (!product) throw new AppError("Product not found", 404);

    const variants = await ProductRepository.findVariantsByProductId(product._id);
    const attributes = await ProductRepository.findAttributeValuesByProductId(product._id);

    const productObj = product.toObject();
    productObj.variants = variants.map(v => {
      const vObj = v.toObject ? v.toObject() : v;
      vObj.price = vObj.prices?.sellingPrice || vObj.prices?.mrp || 0;
      return vObj;
    });
    productObj.price = product.price || 350;
    productObj.salePrice = product.salePrice || null;
    productObj.attributes = attributes.map(a => ({
      name: a.attribute.name,
      value: a.value
    }));

    return productObj;
  }

  async getCatalog(filters, queryOptions) {
    const data = await ProductRepository.queryCatalog(filters, queryOptions);

    // Populate variants and dynamic attribute fields for each catalog product
    const populatedProducts = await Promise.all(
      data.products.map(async (product) => {
        const variants = await ProductRepository.findVariantsByProductId(product._id);
        const attributes = await ProductRepository.findAttributeValuesByProductId(product._id);

        const prodObj = product.toObject();
        prodObj.variants = variants.map(v => {
          const vObj = v.toObject ? v.toObject() : v;
          vObj.price = vObj.prices?.sellingPrice || vObj.prices?.mrp || 0;
          return vObj;
        });
        prodObj.price = product.price || 350;
        prodObj.salePrice = product.salePrice || null;
        prodObj.attributes = attributes.map(a => ({
          name: a.attribute.name,
          value: a.value
        }));
        return prodObj;
      })
    );

    return {
      products: populatedProducts,
      pagination: data.pagination
    };
  }

  async updateProduct(id, updateData, attributePairs) {
    const product = await ProductRepository.findProductById(id);
    if (!product) throw new AppError("Product not found", 404);

    // Verify slug uniqueness if name changes
    if (updateData.name && updateData.name !== product.name) {
      const newSlug = slugify(updateData.name);
      const exists = await ProductRepository.findProductBySlug(newSlug);
      if (exists && exists._id.toString() !== id) {
        throw new AppError("A product with that updated name/slug already exists", 400);
      }
      updateData.slug = newSlug;
    }

    // Validate relationships if changed
    if (updateData.brand) {
      const exists = await models.Brand.findOne({ _id: updateData.brand, isDeleted: false });
      if (!exists) throw new AppError("Invalid Brand ID", 400);
    }
    if (updateData.category) {
      const exists = await models.Category.findOne({ _id: updateData.category, isDeleted: false });
      if (!exists) throw new AppError("Invalid Category ID", 400);
    }
    if (updateData.subcategory) {
      const exists = await models.Subcategory.findOne({ _id: updateData.subcategory, isDeleted: false });
      if (!exists) throw new AppError("Invalid Subcategory ID", 400);
    }

    const updatedBase = await ProductRepository.updateProduct(id, updateData);

    // If the base price or sale price was updated, sync all variant prices
    if (updateData.price !== undefined || updateData.salePrice !== undefined) {
      const variants = await ProductRepository.findVariantsByProductId(id);
      const mrpPrice = updateData.price !== undefined ? updateData.price : (product.price || 350);
      const rawSalePrice = updateData.salePrice !== undefined ? updateData.salePrice : product.salePrice;
      const sellPrice = rawSalePrice !== undefined && rawSalePrice !== null ? rawSalePrice : mrpPrice;
      const offerPrice = rawSalePrice !== undefined && rawSalePrice !== null ? rawSalePrice : null;

      for (const v of variants) {
        v.prices = {
          mrp: mrpPrice,
          sellingPrice: sellPrice,
          costPrice: Math.round(sellPrice * 0.45),
          offerPrice: offerPrice,
          gstPercentage: v.prices?.gstPercentage || 12
        };
        await v.save();
      }
    }

    // Update dynamic attributes if provided
    if (attributePairs) {
      // Clear old mappings
      await ProductRepository.deleteAttributeValuesByProductId(id);

      const targetCategory = updateData.category || product.category._id;

      for (const [attrName, attrValue] of Object.entries(attributePairs)) {
        const attribute = await Attribute.findOne({ name: attrName, isDeleted: false });
        if (!attribute) throw new AppError(`Dynamic attribute '${attrName}' is not registered`, 400);
        if (!attribute.categories.includes(targetCategory)) {
          throw new AppError(`Attribute '${attrName}' is not allowed for this product category`, 400);
        }
        if (!attribute.values.includes(attrValue)) {
          throw new AppError(`Value '${attrValue}' is not supported for '${attrName}'`, 400);
        }

        await ProductRepository.createAttributeValue({
          product: id,
          attribute: attribute._id,
          value: attrValue
        });
      }
    }

    return await this.getProductById(id);
  }

  async deleteProduct(id) {
    const product = await ProductRepository.findProductById(id);
    if (!product) throw new AppError("Product not found", 404);

    await ProductRepository.softDeleteProduct(id);
  }

  async updateVariant(variantId, updateData) {
    const variant = await ProductRepository.findVariantById(variantId);
    if (!variant) throw new AppError("Variant not found", 404);

    // Verify constraints if color/size changed
    if (updateData.color) {
      const exists = await models.Color.findOne({ _id: updateData.color, isDeleted: false });
      if (!exists) throw new AppError("Invalid Color ID", 400);
    }
    if (updateData.size) {
      const exists = await models.Size.findOne({ _id: updateData.size, isDeleted: false });
      if (!exists) throw new AppError("Invalid Size ID", 400);
    }

    const updated = await ProductRepository.updateVariant(variantId, updateData);
    await this.syncProductImages(variant.product);

    const vObj = updated.toObject ? updated.toObject() : updated;
    vObj.price = vObj.prices?.sellingPrice || vObj.prices?.mrp || 0;
    return vObj;
  }

  async deleteVariant(variantId) {
    const variant = await ProductRepository.findVariantById(variantId);
    if (!variant) throw new AppError("Variant not found", 404);

    await ProductRepository.softDeleteVariant(variantId);
    await this.syncProductImages(variant.product);
  }
}

export default new ProductService();
