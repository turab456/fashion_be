import { getModelByMasterType } from "../helpers/masterRegistry.js";
import AppError from "../../../utils/AppError.js";

export class MasterRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    return await this.model.create(data);
  }

  async findAll(filter = {}, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 }, populate = "" } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Merge custom filters with active soft delete protection
    const query = { ...filter, isDeleted: { $ne: true } };

    const totalItems = await this.model.countDocuments(query);
    
    let dbQuery = this.model.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    if (populate) {
      dbQuery = dbQuery.populate(populate);
    }

    const items = await dbQuery;

    return {
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems,
        totalPages: Math.ceil(totalItems / limit)
      }
    };
  }

  async findById(id, populate = "") {
    let dbQuery = this.model.findById(id);
    if (populate) {
      dbQuery = dbQuery.populate(populate);
    }
    return await dbQuery;
  }

  async update(id, data) {
    return await this.model.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true
    });
  }

  async softDelete(id) {
    return await this.model.findByIdAndUpdate(
      id,
      {
        isDeleted: true,
        deletedAt: new Date()
      },
      { new: true }
    );
  }

  async findOne(filter) {
    return await this.model.findOne({ ...filter, isDeleted: { $ne: true } });
  }
}

/**
 * Dynamic factory returning repository instance bound to the request's master type model.
 * @param {String} masterType - Target lookup category
 */
export const getMasterRepository = (masterType) => {
  const model = getModelByMasterType(masterType);
  if (!model) {
    throw new AppError(`Master lookup type '${masterType}' is invalid or not registered`, 404);
  }
  return new MasterRepository(model);
};

export default getMasterRepository;
