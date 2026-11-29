import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { Establishment } from '../src/modules/establishments/establishments.model.js';
import { SubscriptionPlan } from '../src/modules/subscription-plans/subscription-plan.model.js';
import { Subscription } from '../src/modules/subscriptions/subscription.model.js';
import { User } from '../src/modules/users/users.model.js';
import { CURRENCY_TND } from '../src/shared/constants/currency.js';
import {
  SubscriptionPlanStatus,
  SubscriptionStatus,
} from '../src/shared/constants/statuses.js';
import { UserRole, UserStatus } from '../src/shared/constants/roles.js';
import { hashPassword } from '../src/shared/utils/password.js';

const plans = [
  {
    key: 'monthly',
    name: '[DÉMO] Offre mensuelle',
    description: 'Tarif et fonctionnalités fictifs, réservés à la démonstration.',
    price: '29.000',
    durationInMonths: 1,
    features: ['Menu numérique', 'QR Code', 'Gestion des catégories'],
    status: SubscriptionPlanStatus.ACTIVE,
  },
  {
    key: 'annual',
    name: '[DÉMO] Offre annuelle',
    description: 'Tarif et fonctionnalités fictifs, réservés à la démonstration.',
    price: '290.000',
    durationInMonths: 12,
    features: ['Menu numérique', 'QR Code', 'Statistiques avancées'],
    status: SubscriptionPlanStatus.ACTIVE,
  },
  {
    key: 'inactive',
    name: '[DÉMO] Ancienne offre',
    description: 'Offre inactive de démonstration, non proposée aux nouvelles souscriptions.',
    price: '19.000',
    durationInMonths: 1,
    features: ['Menu numérique'],
    status: SubscriptionPlanStatus.INACTIVE,
  },
];

const managers = [
  {
    key: 'medina',
    fullName: 'Gérant Démo — Médina',
    email: 'manager.medina@example.test',
    phone: '+216 70 000 101',
    status: UserStatus.ACTIVE,
    establishments: [
      {
        key: 'cafe-medina',
        name: '[DÉMO] Café de la Médina',
        type: 'Café',
        description: 'Établissement de démonstration situé dans le centre de Tunis.',
        address: 'Adresse de démonstration, Tunis',
        phone: '+216 70 000 201',
        email: 'cafe-medina@example.test',
        location: { latitude: 36.8, longitude: 10.18 },
        subscription: { plan: 'monthly', status: SubscriptionStatus.ACTIVE, startDaysAgo: 15 },
      },
      {
        key: 'restaurant-medina',
        name: '[DÉMO] Restaurant Jasmin',
        type: 'Restaurant',
        description: 'Restaurant fictif pour visualiser les abonnements expirés.',
        address: 'Adresse de démonstration, Tunis',
        phone: '+216 70 000 202',
        email: 'restaurant-jasmin@example.test',
        location: { latitude: 36.81, longitude: 10.17 },
        subscription: { plan: 'annual', status: SubscriptionStatus.EXPIRED, startDaysAgo: 400 },
      },
    ],
  },
  {
    key: 'sousse',
    fullName: 'Gérant Démo — Sousse',
    email: 'manager.sousse@example.test',
    phone: '+216 70 000 102',
    status: UserStatus.ACTIVE,
    establishments: [
      {
        key: 'salon-sousse',
        name: '[DÉMO] Salon de thé Sousse',
        type: 'Salon de thé',
        description: 'Établissement fictif avec un abonnement suspendu.',
        address: 'Adresse de démonstration, Sousse',
        phone: '+216 70 000 203',
        email: 'salon-sousse@example.test',
        location: { latitude: 35.82, longitude: 10.64 },
        subscription: { plan: 'annual', status: SubscriptionStatus.SUSPENDED, startDaysAgo: 60 },
      },
    ],
  },
  {
    key: 'sfax',
    fullName: 'Gérant Démo — Sfax',
    email: 'manager.sfax@example.test',
    phone: '+216 70 000 103',
    status: UserStatus.PENDING,
    establishments: [
      {
        key: 'cafe-sfax',
        name: '[DÉMO] Café Sfax',
        type: 'Café',
        description: 'Établissement fictif avec une souscription en attente.',
        address: 'Adresse de démonstration, Sfax',
        phone: '+216 70 000 204',
        email: 'cafe-sfax@example.test',
        location: { latitude: 34.74, longitude: 10.76 },
        subscription: { plan: 'monthly', status: SubscriptionStatus.PENDING, startDaysAgo: -2 },
      },
    ],
  },
  {
    key: 'disabled',
    fullName: 'Gérant Démo — Compte désactivé',
    email: 'manager.disabled@example.test',
    phone: '+216 70 000 104',
    status: UserStatus.DISABLED,
    establishments: [],
  },
];

function assertSafeTarget() {
  if (!process.argv.includes('--confirm-demo')) {
    throw new Error('Relancez avec --confirm-demo après avoir vérifié la base cible.');
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('Le jeu de démonstration est interdit avec NODE_ENV=production.');
  }
  const isDedicatedDemoDatabase = env.MONGODB_DB_NAME
    && /(?:^|[-_])(demo|dev|local)(?:$|[-_])/i.test(env.MONGODB_DB_NAME);
  const existingDatabaseConfirmed = process.argv.includes('--allow-existing-db')
    && env.MONGODB_DB_NAME === 'choufmenu';
  if (!isDedicatedDemoDatabase && !existingDatabaseConfirmed) {
    throw new Error(
      'Utilisez une base *_demo, *_dev ou *_local, ou confirmez explicitement choufmenu.',
    );
  }
}

function addMonths(date, months) {
  const result = new Date(date);
  const dayOfMonth = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDayOfMonth = new Date(Date.UTC(
    result.getUTCFullYear(),
    result.getUTCMonth() + 1,
    0,
  )).getUTCDate();
  result.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));
  return result;
}

function dateDaysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function upsertPlan(definition) {
  return SubscriptionPlan.findOneAndUpdate(
    { name: definition.name },
    {
      $set: {
        name: definition.name,
        description: definition.description,
        price: mongoose.Types.Decimal128.fromString(definition.price),
        durationInMonths: definition.durationInMonths,
        features: definition.features,
        status: definition.status,
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

async function upsertManager(definition) {
  const passwordHash = await hashPassword(randomBytes(32).toString('hex'));
  return User.findOneAndUpdate(
    { email: definition.email },
    {
      $set: {
        fullName: definition.fullName,
        phone: definition.phone,
        role: UserRole.MANAGER,
        status: definition.status,
      },
      $setOnInsert: {
        passwordHash,
        establishmentIds: [],
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

async function upsertEstablishment(definition, manager) {
  const establishment = await Establishment.findOneAndUpdate(
    { slug: `demo-${definition.key}` },
    {
      $set: {
        name: definition.name,
        type: definition.type,
        description: definition.description,
        address: definition.address,
        phone: definition.phone,
        email: definition.email,
        location: definition.location,
        managerId: manager._id,
      },
    },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  await User.updateOne(
    { _id: manager._id, role: UserRole.MANAGER },
    { $addToSet: { establishmentIds: establishment._id } },
  );
  return establishment;
}

async function upsertSubscription(establishment, definition, plan) {
  const startDate = dateDaysFromNow(-definition.startDaysAgo);
  const endDate = addMonths(startDate, plan.durationInMonths);
  const fields = {
    planId: plan._id,
    startDate,
    endDate,
    status: definition.status,
  };

  if (definition.status !== SubscriptionStatus.PENDING) {
    fields.planSnapshot = {
      name: plan.name,
      description: plan.description,
      priceTnd: plan.price,
      currency: CURRENCY_TND,
      durationInMonths: plan.durationInMonths,
      features: plan.features,
    };
  }

  await Subscription.findOneAndUpdate(
    { establishmentId: establishment._id },
    { $set: fields },
    {
      returnDocument: 'after',
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

async function seedAdminDemoData() {
  const seededPlans = new Map();
  for (const definition of plans) {
    seededPlans.set(definition.key, await upsertPlan(definition));
  }

  for (const managerDefinition of managers) {
    const manager = await upsertManager(managerDefinition);
    for (const establishmentDefinition of managerDefinition.establishments) {
      const establishment = await upsertEstablishment(establishmentDefinition, manager);
      await upsertSubscription(
        establishment,
        establishmentDefinition.subscription,
        seededPlans.get(establishmentDefinition.subscription.plan),
      );
    }
  }
}

async function main() {
  assertSafeTarget();
  await connectDatabase();
  try {
    await seedAdminDemoData();
    console.info(
      `Données Admin de démonstration créées/mises à jour dans la base ${env.MONGODB_DB_NAME}.`,
    );
    console.info('Comptes gérant de démonstration : affichage Admin uniquement, aucun mot de passe n’est fourni.');
  } finally {
    if (mongoose.connection.readyState !== 0) await disconnectDatabase();
  }
}

main().catch((error) => {
  console.error(`Seed Admin de démonstration interrompu : ${error.message}`);
  process.exitCode = 1;
});
