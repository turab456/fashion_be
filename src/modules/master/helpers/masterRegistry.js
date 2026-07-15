import models from "../models/MasterModels.js";

export const masterRegistry = {
  brands: models.Brand,
  brand: models.Brand,
  categories: models.Category,
  category: models.Category,
  collections: models.Collection,
  collection: models.Collection,
  seasons: models.Season,
  season: models.Season,
  genders: models.Gender,
  gender: models.Gender,
  occasions: models.Occasion,
  occasion: models.Occasion,
  materials: models.Material,
  material: models.Material,
  fabrics: models.Fabric,
  fabric: models.Fabric,
  patterns: models.Pattern,
  pattern: models.Pattern,
  fits: models.Fit,
  fit: models.Fit,
  sleeve_types: models.SleeveType,
  sleeve_type: models.SleeveType,
  neck_types: models.NeckType,
  neck_type: models.NeckType,
  lengths: models.Length,
  length: models.Length,
  color_families: models.ColorFamily,
  color_family: models.ColorFamily,
  subcategories: models.Subcategory,
  subcategory: models.Subcategory,
  colors: models.Color,
  color: models.Color,
  sizes: models.Size,
  size: models.Size,
  size_charts: models.SizeChart,
  size_chart: models.SizeChart,
  taxes: models.Tax,
  tax: models.Tax,
  shipping_zones: models.ShippingZone,
  shipping_zone: models.ShippingZone,
  shipping_methods: models.ShippingMethod,
  shipping_method: models.ShippingMethod
};

/**
 * Resolves the target Mongoose model from the master type parameter.
 * @param {String} masterType - Plural name of the master type
 */
export const getModelByMasterType = (masterType) => {
  const model = masterRegistry[masterType];
  return model || null;
};

export default {
  masterRegistry,
  getModelByMasterType
};
