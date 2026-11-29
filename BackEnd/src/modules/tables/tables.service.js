import QRCode from 'qrcode';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/app-error.js';
import { establishmentsRepository } from '../establishments/establishments.repository.js';
import { tablesRepository } from './tables.repository.js';

function tableNotFound() {
  return new AppError('Table not found', { statusCode: 404, code: 'TABLE_NOT_FOUND' });
}

export const tablesService = {
  list(establishmentId) {
    return tablesRepository.findForEstablishment(establishmentId);
  },

  create(establishmentId, tableNumber) {
    return tablesRepository.create(establishmentId, tableNumber);
  },

  async update(establishmentId, tableId, tableNumber) {
    const updated = await tablesRepository.update(tableId, establishmentId, tableNumber);
    if (!updated) throw tableNotFound();
    return updated;
  },

  async delete(establishmentId, tableId) {
    const table = await tablesRepository.findByIdForEstablishment(tableId, establishmentId);
    if (!table) throw tableNotFound();
    if (await tablesRepository.hasOrders(tableId, establishmentId)) {
      throw new AppError('This table has order history and cannot be deleted', {
        statusCode: 409,
        code: 'TABLE_HAS_ORDERS',
      });
    }
    await tablesRepository.delete(tableId, establishmentId);
    return { id: tableId };
  },

  async generateQr(establishmentId, tableId) {
    const [establishment, table] = await Promise.all([
      establishmentsRepository.findById(establishmentId),
      tablesRepository.findByIdForEstablishment(tableId, establishmentId),
    ]);
    if (!establishment) {
      throw new AppError('Establishment not found', {
        statusCode: 404,
        code: 'ESTABLISHMENT_NOT_FOUND',
      });
    }
    if (!table) throw tableNotFound();
    const url = new URL(
      `/menu/${encodeURIComponent(establishment.slug)}/${table.id}`,
      env.CLIENT_URL,
    ).toString();
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 512,
    });
    return { table, url, qrCodeDataUrl };
  },
};
