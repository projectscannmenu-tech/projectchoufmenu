export async function up(db) {
  await db.collection('products').createIndex(
    { establishmentId: 1, categoryId: 1, isAvailable: 1 },
    { name: 'establishmentId_1_categoryId_1_isAvailable_1' },
  );
}

export async function down(db) {
  await db.collection('products').dropIndex('establishmentId_1_categoryId_1_isAvailable_1');
}

