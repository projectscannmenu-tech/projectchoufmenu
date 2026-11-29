import {
  createEstablishmentSchema,
  updateEstablishmentSchema,
} from '../../src/modules/establishments/establishments.validator.js';

const establishmentId = '64b000000000000000000001';

describe('establishment image and optional-field validation', () => {
  test('allows image URLs and optional fields to be cleared', () => {
    const result = updateEstablishmentSchema.safeParse({
      params: { establishmentId },
      body: {
        email: null,
        location: null,
        logoUrl: null,
        photoUrl: null,
      },
    });

    expect(result.success).toBe(true);
  });

  test('allows creation without uploaded images', () => {
    const result = createEstablishmentSchema.safeParse({
      body: {
        name: 'Café Test',
        type: 'Café',
        address: 'Tunis',
        logoUrl: null,
        photoUrl: null,
      },
    });

    expect(result.success).toBe(true);
  });

  test('rejects non-URL image values', () => {
    const result = updateEstablishmentSchema.safeParse({
      params: { establishmentId },
      body: { logoUrl: 'not-a-permanent-url' },
    });

    expect(result.success).toBe(false);
  });
});
