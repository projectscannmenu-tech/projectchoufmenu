import { establishmentsService } from './establishments.service.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';

export const listAdminEstablishments = asyncHandler(async (req, res) => {
  const data = await establishmentsService.listForAdmin(req.validated.query);
  return sendSuccess(res, { data });
});

export const listEstablishments = asyncHandler(async (req, res) => {
  const data = await establishmentsService.listForUser(req.user);
  return sendSuccess(res, { data });
});

export const createEstablishment = asyncHandler(async (req, res) => {
  const data = await establishmentsService.createForManager(req.user, req.body);
  return sendSuccess(res, { message: 'Establishment created', data, statusCode: 201 });
});

export const updateEstablishment = asyncHandler(async (req, res) => {
  const data = await establishmentsService.updateForManager(
    req.user,
    req.params.establishmentId,
    req.body,
  );
  return sendSuccess(res, { message: 'Establishment updated', data });
});

export const uploadEstablishmentImage = asyncHandler(async (req, res) => {
  const data = await establishmentsService.uploadImage(req.file);
  return sendSuccess(res, { message: 'Image uploaded', data });
});

export const deleteEstablishment = asyncHandler(async (req, res) => {
  await establishmentsService.deleteForManager(req.user, req.params.establishmentId);
  return sendSuccess(res, { message: 'Establishment deleted', data: null });
});

