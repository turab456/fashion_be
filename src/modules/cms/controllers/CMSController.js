import CMSService from "../services/CMSService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class CMSController {
  // ==========================================
  // 1. HOMEPAGE CMS HANDLERS
  // ==========================================
  getActiveHomepage = catchAsync(async (req, res) => {
    const data = await CMSService.getActiveHomepageCMS();
    return sendResponse(res, 200, "Active homepage layout fetched successfully", data);
  });

  configureHomepage = catchAsync(async (req, res) => {
    const { sectionKey } = req.params;
    const section = await CMSService.configureHomepageSection(sectionKey, req.body);
    return sendResponse(res, 200, `Homepage section '${sectionKey}' updated successfully`, section);
  });

  getHomepageAdmin = catchAsync(async (req, res) => {
    const data = await CMSService.getAllHomepageCMSForAdmin();
    return sendResponse(res, 200, "All homepage configurations fetched for admin", data);
  });

  // ==========================================
  // 2. BANNER HANDLERS
  // ==========================================
  getActiveBanners = catchAsync(async (req, res) => {
    const { position } = req.query;
    const banners = await CMSService.getActiveBanners(position);
    return sendResponse(res, 200, "Active banners retrieved", banners);
  });

  getBannersAdmin = catchAsync(async (req, res) => {
    const { position } = req.query;
    const banners = await CMSService.getBannersForAdmin(position);
    return sendResponse(res, 200, "All banners retrieved for admin", banners);
  });

  createBanner = catchAsync(async (req, res) => {
    const banner = await CMSService.createBanner(req.body);
    return sendResponse(res, 201, "Banner created successfully", banner);
  });

  updateBanner = catchAsync(async (req, res) => {
    const { id } = req.params;
    const banner = await CMSService.updateBanner(id, req.body);
    return sendResponse(res, 200, "Banner updated successfully", banner);
  });

  deleteBanner = catchAsync(async (req, res) => {
    const { id } = req.params;
    await CMSService.deleteBanner(id);
    return sendResponse(res, 200, "Banner deleted successfully");
  });

  clickBanner = catchAsync(async (req, res) => {
    const { id } = req.params;
    await CMSService.trackBannerClick(id);
    return sendResponse(res, 200, "Banner click logged");
  });

  // ==========================================
  // 3. FAQ HANDLERS
  // ==========================================
  getActiveFAQs = catchAsync(async (req, res) => {
    const { category } = req.query;
    const faqs = await CMSService.getActiveFAQs(category);
    return sendResponse(res, 200, "FAQs retrieved successfully", faqs);
  });

  getFAQsAdmin = catchAsync(async (req, res) => {
    const { category } = req.query;
    const faqs = await CMSService.getFAQsForAdmin(category);
    return sendResponse(res, 200, "All FAQs retrieved for admin", faqs);
  });

  createFAQ = catchAsync(async (req, res) => {
    const faq = await CMSService.createFAQ(req.body);
    return sendResponse(res, 201, "FAQ added successfully", faq);
  });

  updateFAQ = catchAsync(async (req, res) => {
    const { id } = req.params;
    const faq = await CMSService.updateFAQ(id, req.body);
    return sendResponse(res, 200, "FAQ updated successfully", faq);
  });

  deleteFAQ = catchAsync(async (req, res) => {
    const { id } = req.params;
    await CMSService.deleteFAQ(id);
    return sendResponse(res, 200, "FAQ deleted successfully");
  });

  // ==========================================
  // 4. CMS PAGE HANDLERS
  // ==========================================
  getPageBySlug = catchAsync(async (req, res) => {
    const { slug } = req.params;
    const page = await CMSService.getCMSPageBySlug(slug);
    return sendResponse(res, 200, "CMS Page fetched successfully", page);
  });

  getPagesAdmin = catchAsync(async (req, res) => {
    const pages = await CMSService.getCMSPagesForAdmin();
    return sendResponse(res, 200, "All CMS pages fetched for admin", pages);
  });

  createPage = catchAsync(async (req, res) => {
    const page = await CMSService.createCMSPage(req.body);
    return sendResponse(res, 201, "CMS Page created successfully", page);
  });

  updatePage = catchAsync(async (req, res) => {
    const { id } = req.params;
    const page = await CMSService.updateCMSPage(id, req.body);
    return sendResponse(res, 200, "CMS Page updated successfully", page);
  });

  deletePage = catchAsync(async (req, res) => {
    const { id } = req.params;
    await CMSService.deleteCMSPage(id);
    return sendResponse(res, 200, "CMS Page deleted successfully");
  });
}

export default new CMSController();
