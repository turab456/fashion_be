import CMSRepository from "../repositories/CMSRepository.js";
import AppError from "../../../utils/AppError.js";
import slugify from "../../../utils/slug.js";
import ProductRepository from "../../product/repositories/ProductRepository.js";

export class CMSService {
  // ==========================================
  // 1. HOMEPAGE CMS SERVICE
  // ==========================================
  async configureHomepageSection(sectionKey, sectionData) {
    return await CMSRepository.createOrUpdateHomepageSection(sectionKey, sectionData);
  }

  async getActiveHomepageCMS() {
    const rawSections = await CMSRepository.findHomepageSections({ isEnabled: true });
    
    // Apply dynamic date-scheduling filters
    const now = new Date();
    const activeSections = rawSections.filter((section) => {
      const { startDate, endDate } = section.scheduling;
      if (startDate && startDate > now) return false;
      if (endDate && endDate < now) return false;
      return true;
    });

    // Populate variants for products inside CMS sections
    const populatedSections = [];
    for (const section of activeSections) {
      const sectionObj = section.toObject();
      if (sectionObj.content && sectionObj.content.items) {
        for (const item of sectionObj.content.items) {
          if (item.product) {
            console.log(`[DEBUG] Found product ${item.product.name} (ID: ${item.product._id}) in section ${sectionObj.sectionKey}`);
            const variants = await ProductRepository.findVariantsByProductId(item.product._id);
            console.log(`[DEBUG] Variants found in db: ${variants.length}`);
            item.product.variants = variants;
            console.log(`[DEBUG] Attached variants count on plain object: ${item.product.variants?.length}`);
          }
        }
      }
      populatedSections.push(sectionObj);
    }
    return populatedSections;
  }

  async getAllHomepageCMSForAdmin() {
    const rawSections = await CMSRepository.findHomepageSections();
    const populatedSections = [];
    for (const section of rawSections) {
      const sectionObj = section.toObject();
      if (sectionObj.content && sectionObj.content.items) {
        for (const item of sectionObj.content.items) {
          if (item.product) {
            const variants = await ProductRepository.findVariantsByProductId(item.product._id);
            item.product.variants = variants;
          }
        }
      }
      populatedSections.push(sectionObj);
    }
    return populatedSections;
  }

  // ==========================================
  // 2. BANNER SERVICE
  // ==========================================
  async createBanner(bannerData) {
    return await CMSRepository.createBanner(bannerData);
  }

  async getActiveBanners(position) {
    const filters = { status: "Active" };
    if (position) filters.position = position;

    const rawBanners = await CMSRepository.findBanners(filters);

    // Apply date-scheduling filters
    const now = new Date();
    return rawBanners.filter((banner) => {
      const { startDate, endDate } = banner.scheduling;
      if (startDate && startDate > now) return false;
      if (endDate && endDate < now) return false;
      return true;
    });
  }

  async getBannersForAdmin(position) {
    const filters = {};
    if (position) filters.position = position;
    return await CMSRepository.findBanners(filters);
  }

  async updateBanner(id, updateData) {
    const banner = await CMSRepository.findBannerById(id);
    if (!banner) throw new AppError("Banner not found", 404);

    return await CMSRepository.updateBanner(id, updateData);
  }

  async deleteBanner(id) {
    const banner = await CMSRepository.findBannerById(id);
    if (!banner) throw new AppError("Banner not found", 404);

    await CMSRepository.softDeleteBanner(id);
  }

  async trackBannerClick(id) {
    const banner = await CMSRepository.findBannerById(id);
    if (!banner) throw new AppError("Banner not found", 404);

    return await CMSRepository.incrementBannerClicks(id);
  }

  // ==========================================
  // 3. FAQ SERVICE
  // ==========================================
  async createFAQ(faqData) {
    return await CMSRepository.createFAQ(faqData);
  }

  async getActiveFAQs(category) {
    const filters = { status: "Active" };
    if (category) filters.category = category;
    return await CMSRepository.findFAQs(filters);
  }

  async getFAQsForAdmin(category) {
    const filters = {};
    if (category) filters.category = category;
    return await CMSRepository.findFAQs(filters);
  }

  async updateFAQ(id, updateData) {
    return await CMSRepository.updateFAQ(id, updateData);
  }

  async deleteFAQ(id) {
    await CMSRepository.softDeleteFAQ(id);
  }

  // ==========================================
  // 4. CMS PAGE SERVICE
  // ==========================================
  async createCMSPage(pageData) {
    const slug = slugify(pageData.title);
    const existingPage = await CMSRepository.findCMSPageBySlug(slug);
    if (existingPage) {
      throw new AppError("A CMS page with that title/slug already exists", 400);
    }

    return await CMSRepository.createCMSPage({
      ...pageData,
      slug
    });
  }

  async getCMSPageBySlug(slug) {
    const page = await CMSRepository.findCMSPageBySlug(slug);
    if (!page || page.status !== "Active") {
      throw new AppError("CMS page not found or is currently inactive", 404);
    }
    return page;
  }

  async getCMSPagesForAdmin() {
    return await CMSRepository.findCMSPages();
  }

  async updateCMSPage(id, updateData) {
    const page = await CMSRepository.findCMSPageById(id);
    if (!page) throw new AppError("CMS page not found", 404);

    if (updateData.title && updateData.title !== page.title) {
      const newSlug = slugify(updateData.title);
      const exists = await CMSRepository.findCMSPageBySlug(newSlug);
      if (exists && exists._id.toString() !== id) {
        throw new AppError("A CMS page with that updated title/slug already exists", 400);
      }
      updateData.slug = newSlug;
    }

    return await CMSRepository.updateCMSPage(id, updateData);
  }

  async deleteCMSPage(id) {
    const page = await CMSRepository.findCMSPageById(id);
    if (!page) throw new AppError("CMS page not found", 404);

    await CMSRepository.softDeleteCMSPage(id);
  }
}

export default new CMSService();
