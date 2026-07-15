import MasterService from "../services/MasterService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class MasterController {
  create = catchAsync(async (req, res) => {
    const { masterType } = req.params;
    const item = await MasterService.createMaster(masterType, req.body);
    return sendResponse(res, 201, `${masterType.replace(/_/g, " ")} created successfully`, item);
  });

  getAll = catchAsync(async (req, res) => {
    const { masterType } = req.params;
    const { q, status, category, zone, page, limit, sort } = req.query;

    const filters = { q, status, category, zone };
    const queryOptions = { page, limit, sort };

    const data = await MasterService.getAllMasters(masterType, filters, queryOptions);
    return sendResponse(
      res,
      200,
      `${masterType.replace(/_/g, " ")} lists retrieved successfully`,
      data.items,
      data.pagination
    );
  });

  getById = catchAsync(async (req, res) => {
    const { masterType, id } = req.params;
    const item = await MasterService.getMasterById(masterType, id);
    return sendResponse(res, 200, `${masterType.replace(/_/g, " ")} item retrieved successfully`, item);
  });

  update = catchAsync(async (req, res) => {
    const { masterType, id } = req.params;
    const item = await MasterService.updateMaster(masterType, id, req.body);
    return sendResponse(res, 200, `${masterType.replace(/_/g, " ")} updated successfully`, item);
  });

  delete = catchAsync(async (req, res) => {
    const { masterType, id } = req.params;
    await MasterService.deleteMaster(masterType, id);
    return sendResponse(res, 200, `${masterType.replace(/_/g, " ")} soft-deleted successfully`);
  });
}

export default new MasterController();
