
import QRCode from 'qrcode';
import { Table } from './tables.model.js';
import { Establishment } from '../establishments/establishments.model.js';

// À adapter selon le chemin réel de ton modèle Establishment.
const PUBLIC_MENU_BASE_URL = process.env.PUBLIC_MENU_BASE_URL;

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function handleDuplicateTableNumber(error) {
  if (error.code === 11000) {
    throw createError(
      'This table number already exists in this establishment.',
      409
    );
  }
  throw error;
}

export const tablesService = {
  // CREATE
  async create(establishmentId, input) {
    try {
      return await Table.create({
        establishmentId,
        tableNumber: input.tableNumber,
      });
    } catch (error) {
      handleDuplicateTableNumber(error);
    }
  },

  // READ
  async list(establishmentId) {
    return Table.find({ establishmentId })
      .sort({ tableNumber: 1 })
      .lean();
  },

  // UPDATE
  async update(establishmentId, tableId, input) {
    try {
      const table = await Table.findOneAndUpdate(
        {
          _id: tableId,
          establishmentId,
        },
        {
          $set: {
            tableNumber: input.tableNumber,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

      if (!table) {
        throw createError('Table not found.', 404);
      }

      return table;
    } catch (error) {
      handleDuplicateTableNumber(error);
    }
  },

  // DELETE
  async delete(establishmentId, tableId) {
    const table = await Table.findOneAndDelete({
      _id: tableId,
      establishmentId,
    });

    if (!table) {
      throw createError('Table not found.', 404);
    }

    return table;
  },

  // GENERATE QR CODE
  async generateQrCode(establishmentId, tableId) {
    const table = await Table.findOne({
      _id: tableId,
      establishmentId,
    });

    if (!table) {
      throw createError('Table not found.', 404);
    }

    const establishment = await Establishment.findById(
      establishmentId
    ).select('slug').lean();

    if (!establishment) {
      throw createError('Establishment not found.', 404);
    }

    if (!PUBLIC_MENU_BASE_URL) {
      throw createError(
        'PUBLIC_MENU_BASE_URL is not configured.',
        500
      );
    }

    // URL publique du menu avec identification de la table
    const menuUrl =
      `${PUBLIC_MENU_BASE_URL.replace(/\/+$/, '')}/${establishment.slug}` +
      `?table=${table._id}`;

    // Générer l'image QR Code en Data URL
    const qrImageUrl = await QRCode.toDataURL(menuUrl, {
      errorCorrectionLevel: 'H',
      width: 400,
      margin: 2,
    });

    // Enregistrer les informations du QR Code
    table.qrCodeUrl = menuUrl;
    table.qrImageUrl = qrImageUrl;

    await table.save();

    return {
      table,
      qrCodeUrl: menuUrl,
      qrImageUrl,
    };
  },
};
