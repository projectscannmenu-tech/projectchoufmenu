const indexes = [
  ['users', { email: 1 }, { unique: true, name: 'email_1' }],
  ['users', { role: 1, status: 1 }, { name: 'role_1_status_1' }],
  ['users', { establishmentIds: 1 }, { name: 'establishmentIds_1' }],
  ['users', { establishmentId: 1 }, { name: 'establishmentId_1' }],
  ['establishments', { slug: 1 }, { unique: true, name: 'slug_1' }],
  ['establishments', { managerId: 1 }, { name: 'managerId_1' }],
  ['establishments', { managerId: 1, createdAt: -1 }, { name: 'managerId_1_createdAt_-1' }],
  ['categories', { establishmentId: 1 }, { name: 'establishmentId_1' }],
  ['categories', { establishmentId: 1, displayOrder: 1 }, { name: 'establishmentId_1_displayOrder_1' }],
  ['products', { establishmentId: 1 }, { name: 'establishmentId_1' }],
  ['products', { categoryId: 1 }, { name: 'categoryId_1' }],
  ['products', { establishmentId: 1, categoryId: 1 }, { name: 'establishmentId_1_categoryId_1' }],
  ['products', { establishmentId: 1, isAvailable: 1 }, { name: 'establishmentId_1_isAvailable_1' }],
  ['tables', { establishmentId: 1, tableNumber: 1 }, {
    unique: true,
    name: 'establishment_table_number_unique',
  }],
  ['orders', { establishmentId: 1 }, { name: 'establishmentId_1' }],
  ['orders', { tableId: 1 }, { name: 'tableId_1' }],
  ['orders', { establishmentId: 1, createdAt: -1 }, { name: 'establishmentId_1_createdAt_-1' }],
  ['orders', { tableId: 1, createdAt: -1 }, { name: 'tableId_1_createdAt_-1' }],
  ['orders', { establishmentId: 1, status: 1, createdAt: -1 }, {
    name: 'establishmentId_1_status_1_createdAt_-1',
  }],
  ['orders', { waiterId: 1, status: 1 }, { name: 'waiterId_1_status_1' }],
  ['subscriptionPlans', { status: 1, createdAt: -1 }, { name: 'status_1_createdAt_-1' }],
  ['subscriptions', { establishmentId: 1 }, { name: 'establishmentId_1' }],
  ['subscriptions', { establishmentId: 1, status: 1 }, { name: 'establishmentId_1_status_1' }],
  ['subscriptions', { planId: 1, status: 1 }, { name: 'planId_1_status_1' }],
  ['subscriptions', { status: 1, endDate: 1 }, { name: 'status_1_endDate_1' }],
];

export async function up(db) {
  for (const [collectionName, keys, options] of indexes) {
    await db.collection(collectionName).createIndex(keys, options);
  }
}

export async function down(db) {
  for (const [collectionName, _keys, options] of [...indexes].reverse()) {
    await db.collection(collectionName).dropIndex(options.name);
  }
}

