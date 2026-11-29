const indexes = [
  ['subscriptions', { renewalOf: 1 }, { name: 'renewalOf_1' }],
  ['subscriptions', { establishmentId: 1, createdAt: -1 }, {
    name: 'establishmentId_1_createdAt_-1',
  }],
  ['paymentMethods', { status: 1, createdAt: -1 }, { name: 'status_1_createdAt_-1' }],
  ['payments', { subscriptionId: 1, status: 1 }, {
    unique: true,
    partialFilterExpression: { status: 'Pending' },
    name: 'one_pending_payment_per_subscription',
  }],
  ['payments', { subscriptionId: 1, submittedAt: -1 }, {
    name: 'subscriptionId_1_submittedAt_-1',
  }],
  ['payments', { establishmentId: 1, submittedAt: -1 }, {
    name: 'establishmentId_1_submittedAt_-1',
  }],
  ['payments', { managerId: 1, submittedAt: -1 }, {
    name: 'managerId_1_submittedAt_-1',
  }],
  ['payments', { status: 1, submittedAt: -1 }, { name: 'status_1_submittedAt_-1' }],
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
