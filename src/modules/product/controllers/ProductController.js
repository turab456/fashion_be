import ProductService from "../services/ProductService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export class ProductController {
  createProduct = catchAsync(async (req, res) => {
    const { attributes, ...productData } = req.body;
    const product = await ProductService.createProduct(productData, attributes);
    return sendResponse(res, 201, "Product created successfully", product);
  });

  createVariant = catchAsync(async (req, res) => {
    const { productId } = req.params;
    const variant = await ProductService.createVariant(productId, req.body);
    return sendResponse(res, 201, "Product variant added successfully", variant);
  });

  getCatalog = catchAsync(async (req, res) => {
    const {
      category,
      subcategory,
      brand,
      collectionRef,
      minPrice,
      maxPrice,
      colors,
      sizes,
      attrs,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      isRecommended,
      isEditorsPick,
      q,
      page,
      limit,
      sort,
      status
    } = req.query;

    // Parse array filters
    const parsedColors = colors ? colors.split(",") : [];
    const parsedSizes = sizes ? sizes.split(",") : [];

    // Parse dynamic attribute query strings: e.g. attrs=Transparency:Opaque,Stretch:High
    const parsedAttributes = {};
    if (attrs) {
      attrs.split(",").forEach((pair) => {
        const [k, v] = pair.split(":");
        if (k && v) {
          parsedAttributes[k.trim()] = v.trim();
        }
      });
    }

    const filters = {
      category,
      subcategory,
      brand,
      collectionRef,
      minPrice,
      maxPrice,
      colors: parsedColors,
      sizes: parsedSizes,
      attributes: parsedAttributes,
      isFeatured: isFeatured === "true",
      isTrending: isTrending === "true",
      isBestSeller: isBestSeller === "true",
      isNewArrival: isNewArrival === "true",
      isRecommended: isRecommended === "true",
      isEditorsPick: isEditorsPick === "true",
      q,
      status
    };

    const queryOptions = { page, limit, sort };

    const data = await ProductService.getCatalog(filters, queryOptions);

    return sendResponse(res, 200, "Catalog retrieved successfully", data.products, data.pagination);
  });

  getProductBySlug = catchAsync(async (req, res) => {
    const { slug } = req.params;
    const product = await ProductService.getProductBySlug(slug);
    return sendResponse(res, 200, "Product retrieved successfully by slug", product);
  });

  getProductById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const product = await ProductService.getProductById(id);
    return sendResponse(res, 200, "Product retrieved successfully by ID", product);
  });

  updateProduct = catchAsync(async (req, res) => {
    const { id } = req.params;
    const { attributes, ...updateData } = req.body;
    const product = await ProductService.updateProduct(id, updateData, attributes);
    return sendResponse(res, 200, "Product details updated successfully", product);
  });

  deleteProduct = catchAsync(async (req, res) => {
    const { id } = req.params;
    await ProductService.deleteProduct(id);
    return sendResponse(res, 200, "Product soft-deleted successfully");
  });

  updateVariant = catchAsync(async (req, res) => {
    const { variantId } = req.params;
    const variant = await ProductService.updateVariant(variantId, req.body);
    return sendResponse(res, 200, "Variant updated successfully", variant);
  });

  deleteVariant = catchAsync(async (req, res) => {
    const { variantId } = req.params;
    await ProductService.deleteVariant(variantId);
    return sendResponse(res, 200, "Variant soft-deleted successfully");
  });

  uploadImage = catchAsync(async (req, res) => {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: "No image data provided" });
    }

    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ success: false, message: "Invalid base64 image data" });
    }

    const imageType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    let extension = "png";
    if (imageType.includes("jpeg") || imageType.includes("jpg")) {
      extension = "jpg";
    } else if (imageType.includes("webp")) {
      extension = "webp";
    } else if (imageType.includes("gif")) {
      extension = "gif";
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `img-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${extension}`;
    const filepath = path.join(uploadsDir, filename);

    fs.writeFileSync(filepath, buffer);

    const relativeUrl = `/uploads/${filename}`;
    const absoluteUrl = `${req.protocol}://${req.get("host")}${relativeUrl}`;

    return sendResponse(res, 200, "Image uploaded successfully", { url: absoluteUrl });
  });
}

export default new ProductController();
