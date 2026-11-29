import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { publicMenuService } from './public-menu.service.js';

export const getTableMenu = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await publicMenuService.getTableMenu(req.params.slug, req.params.tableId),
  })
));

export const getPublicProduct = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await publicMenuService.getProduct(req.params.slug, req.params.productId),
  })
));

