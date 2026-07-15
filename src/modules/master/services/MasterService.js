import getMasterRepository from "../repositories/MasterRepository.js";
import AppError from "../../../utils/AppError.js";
import slugify from "../../../utils/slug.js";
import models from "../models/MasterModels.js";

export class MasterService {
  // Helper to determine populate fields based on master category
  getPopulateFields(masterType) {
    if (masterType === "subcategories") return "category";
    if (masterType === "colors") return "colorFamily";
    if (masterType === "shipping_methods") return "zone";
    if (masterType === "size_charts") return "category chart.size";
    return "";
  }

  // Helper to validate relationship bindings
  async validateRelationships(masterType, data) {
    if (masterType === "subcategories" && data.category) {
      const exists = await models.Category.findOne({ _id: data.category, isDeleted: false });
      if (!exists) throw new AppError("Invalid parent category ID provided", 400);
    }
    if (masterType === "colors" && data.colorFamily) {
      const exists = await models.ColorFamily.findOne({ _id: data.colorFamily, isDeleted: false });
      if (!exists) throw new AppError("Invalid color family ID provided", 400);
    }
    if (masterType === "shipping_methods" && data.zone) {
      const exists = await models.ShippingZone.findOne({ _id: data.zone, isDeleted: false });
      if (!exists) throw new AppError("Invalid shipping zone ID provided", 400);
    }
  }

  // Helper to block deletion if foreign keys depend on this record
  async enforceReferentialIntegrity(masterType, id) {
    if (masterType === "categories") {
      const dependents = await models.Subcategory.countDocuments({ category: id, isDeleted: false });
      if (dependents > 0) {
        throw new AppError("Cannot delete category because active subcategories are linked to it", 400);
      }
    }
    if (masterType === "color_families") {
      const dependents = await models.Color.countDocuments({ colorFamily: id, isDeleted: false });
      if (dependents > 0) {
        throw new AppError("Cannot delete color family because active colors are linked to it", 400);
      }
    }
    if (masterType === "shipping_zones") {
      const dependents = await models.ShippingMethod.countDocuments({ zone: id, isDeleted: false });
      if (dependents > 0) {
        throw new AppError("Cannot delete shipping zone because active shipping methods are linked to it", 400);
      }
    }
  }

  async createMaster(masterType, data) {
    const repository = getMasterRepository(masterType);

    // Auto-generate URL slugs if schema supports slug and is not explicitly provided
    if (repository.model.schema.path("slug")) {
      const source = data.name || data.title;
      if (!data.slug && source) {
        data.slug = slugify(source);
      } else if (data.slug) {
        data.slug = slugify(data.slug);
      }

      // Check slug uniqueness
      const existingSlug = await repository.findOne({ slug: data.slug });
      if (existingSlug) {
        throw new AppError(`A master entry of type '${masterType}' with that name/slug already exists`, 400);
      }
    } else if (repository.model.schema.path("name")) {
      // Check name uniqueness for simple tables without slugs
      const existingName = await repository.findOne({ name: data.name });
      if (existingName) {
        throw new AppError(`A master entry of type '${masterType}' with that name already exists`, 400);
      }
    }

    // Validate foreign keys
    await this.validateRelationships(masterType, data);

    return await repository.create(data);
  }

  async getAllMasters(masterType, filters = {}, queryOptions = {}) {
    const repository = getMasterRepository(masterType);
    const populate = this.getPopulateFields(masterType);

    // Convert q string into text regex query
    const dbFilter = {};
    if (filters.q && repository.model.schema.path("name")) {
      dbFilter.name = { $regex: filters.q, $options: "i" };
    }

    // Capture standard filters (e.g. status)
    if (filters.status) {
      dbFilter.status = filters.status;
    }

    // Support subcategory-specific parent category filter
    if (filters.category && masterType === "subcategories") {
      dbFilter.category = filters.category;
    }

    // Support shipping-method zone filter
    if (filters.zone && masterType === "shipping_methods") {
      dbFilter.zone = filters.zone;
    }

    const options = {
      page: queryOptions.page || 1,
      limit: queryOptions.limit || 10,
      sort: queryOptions.sort || { createdAt: -1 },
      populate
    };

    return await repository.findAll(dbFilter, options);
  }

  async getMasterById(masterType, id) {
    const repository = getMasterRepository(masterType);
    const populate = this.getPopulateFields(masterType);

    const item = await repository.findById(id, populate);
    if (!item) {
      throw new AppError(`Master item not found in '${masterType}' for ID: ${id}`, 404);
    }
    return item;
  }

  async updateMaster(masterType, id, data) {
    const repository = getMasterRepository(masterType);

    // Validate existence
    const item = await repository.findById(id);
    if (!item) {
      throw new AppError("Item not found", 404);
    }

    // Handle slug validation changes
    if (data.name && repository.model.schema.path("slug")) {
      const newSlug = slugify(data.name);
      if (newSlug !== item.slug) {
        data.slug = newSlug;
        const exists = await repository.findOne({ slug: newSlug, _id: { $ne: id } });
        if (exists) {
          throw new AppError("A master entry with that updated name/slug already exists", 400);
        }
      }
    }

    // Validate foreign keys
    await this.validateRelationships(masterType, data);

    return await repository.update(id, data);
  }

  async deleteMaster(masterType, id) {
    const repository = getMasterRepository(masterType);

    // Validate existence
    const item = await repository.findById(id);
    if (!item) {
      throw new AppError("Item not found", 404);
    }

    // Enforce referential safety checks
    await this.enforceReferentialIntegrity(masterType, id);

    return await repository.softDelete(id);
  }
}

export default new MasterService();
