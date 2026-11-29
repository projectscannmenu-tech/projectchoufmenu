import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { dashboardService } from './dashboard.service.js';

export const getDashboard = asyncHandler(async (_req, res) => (
  sendSuccess(res, { data: await dashboardService.getOverview() })
));

export const getStatistics = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await dashboardService.getStatistics(req.validated.query) })
));

