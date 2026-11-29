
import { tablesService } from './tables.service.js';

// GET /establishments/:establishmentId/tables
export async function listTables(req, res, next) {
  try {
    const tables = await tablesService.list(
      req.params.establishmentId
    );

    res.status(200).json({
      success: true,
      data: tables,
    });
  } catch (error) {
    next(error);
  }
}

// POST /establishments/:establishmentId/tables
export async function createTable(req, res, next) {
  try {
    const table = await tablesService.create(
      req.params.establishmentId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Table created successfully.',
      data: table,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /establishments/:establishmentId/tables/:tableId
export async function updateTable(req, res, next) {
  try {
    const table = await tablesService.update(
      req.params.establishmentId,
      req.params.tableId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Table updated successfully.',
      data: table,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /establishments/:establishmentId/tables/:tableId
export async function deleteTable(req, res, next) {
  try {
    await tablesService.delete(
      req.params.establishmentId,
      req.params.tableId
    );

    res.status(200).json({
      success: true,
      message: 'Table deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

// GET /establishments/:establishmentId/tables/:tableId/qr
export async function generateTableQrCode(req, res, next) {
  try {
    const result = await tablesService.generateQrCode(
      req.params.establishmentId,
      req.params.tableId
    );

    res.status(200).json({
      success: true,
      message: 'QR Code generated successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
