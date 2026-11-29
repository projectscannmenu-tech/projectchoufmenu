import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { tablesService } from './tables.service.js';

export const listTables = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await tablesService.list(req.params.establishmentId) })
));

export const createTable = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Table created',
    data: await tablesService.create(req.params.establishmentId, req.body.tableNumber),
  })
));

export const updateTable = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Table updated',
    data: await tablesService.update(
      req.params.establishmentId,
      req.params.tableId,
      req.body.tableNumber,
    ),
  })
));

export const deleteTable = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Table deleted',
    data: await tablesService.delete(req.params.establishmentId, req.params.tableId),
  })
));

export const generateTableQrCode = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await tablesService.generateQr(req.params.establishmentId, req.params.tableId),
  })
));

