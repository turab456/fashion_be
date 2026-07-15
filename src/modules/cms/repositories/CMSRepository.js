import { HomepageCMS, Banner, FAQ, CMSPage } from "../models/CMSModels.js";

export class CMSRepository {
  // ==========================================
  // 1. HOMEPAGE CMS METHODS
  // ==========================================
  async createOrUpdateHomepageSection(sectionKey, sectionData) {
    return await HomepageCMS.findOneAndUpdate(
      { sectionKey },
      { $set: sectionData },
      { new: true, upsert: true, runValidators: true }
    ).populate("content.items.product").populate("content.items.collectionRef");
  }

  async findHomepageSections(filter = {}) {
    return await HomepageCMS.find({ ...filter, isDeleted: false })
      .sort({ sortOrder: 1 })
      .populate("content.items.product")
      .populate("content.items.collectionRef");
  }

  async findHomepageSectionByKey(sectionKey) {
    return await HomepageCMS.findOne({ sectionKey, isDeleted: false })
      .populate("content.items.product")
      .populate("content.items.collectionRef");
  }

  // ==========================================
  // 2. BANNER METHODS
  // ==========================================
  async createBanner(bannerData) {
    return await Banner.create(bannerData);
  }

  async findBanners(filter = {}) {
    return await Banner.find({ ...filter, isDeleted: false }).sort({ priority: -1 });
  }

  async findBannerById(id) {
    return await Banner.findById(id);
  }

  async updateBanner(id, updateData) {
    return await Banner.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });
  }

  async softDeleteBanner(id) {
    return await Banner.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async incrementBannerClicks(id) {
    return await Banner.findByIdAndUpdate(id, { $inc: { clickCount: 1 } }, { new: true });
  }

  // ==========================================
  // 3. FAQ METHODS
  // ==========================================
  async createFAQ(faqData) {
    return await FAQ.create(faqData);
  }

  async findFAQs(filter = {}) {
    return await FAQ.find({ ...filter, isDeleted: false }).sort({ sortOrder: 1 });
  }

  async updateFAQ(id, updateData) {
    return await FAQ.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });
  }

  async softDeleteFAQ(id) {
    return await FAQ.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  // ==========================================
  // 4. CMS PAGE METHODS
  // ==========================================
  async createCMSPage(pageData) {
    return await CMSPage.create(pageData);
  }

  async findCMSPages(filter = {}) {
    return await CMSPage.find({ ...filter, isDeleted: false });
  }

  async findCMSPageBySlug(slug) {
    return await CMSPage.findOne({ slug, isDeleted: false });
  }

  async findCMSPageById(id) {
    return await CMSPage.findById(id);
  }

  async updateCMSPage(id, updateData) {
    return await CMSPage.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });
  }

  async softDeleteCMSPage(id) {
    return await CMSPage.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }
}

export default new CMSRepository();
