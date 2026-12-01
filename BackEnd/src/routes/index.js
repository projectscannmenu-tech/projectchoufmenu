import { Router } from 'express';
import { authRoutes } from '../modules/auth/auth.routes.js';
import { establishmentRoutes } from '../modules/establishments/establishments.routes.js';
import { categoryRoutes } from '../modules/categories/categories.routes.js';
import { productRoutes } from '../modules/products/products.routes.js';
import { tableRoutes } from '../modules/tables/tables.routes.js';
import { orderRoutes, publicOrderRoutes } from '../modules/orders/orders.routes.js';
import { subscriptionPlanRoutes,publicPlanRoutes } from '../modules/subscription-plans/subscription-plans.routes.js';
import { subscriptionRoutes } from '../modules/subscriptions/subscriptions.routes.js';
import { dashboardRoutes } from '../modules/dashboard/dashboard.routes.js';
import { paymentMethodRoutes } from '../modules/payment-methods/payment-methods.routes.js';
import { paymentRoutes } from '../modules/payments/payments.routes.js';
import { publicMenuRoutes } from '../modules/public-menu/public-menu.routes.js';
import { sendSuccess } from '../shared/utils/api-response.js';
import { searchRoutes } from '../modules/search/search.routes.js';
import { userRoutes, waiterRoutes, invitationRoutes } from '../modules/users/users.routes.js';
import { waiterSpaceRoutes } from '../modules/waiter-space/waiter-space.routes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (_req, res) => sendSuccess(res, {
  message: 'API is ready',
  data: { status: 'ok' },
}));
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/users', userRoutes);
apiRoutes.use('/establishments', establishmentRoutes);
apiRoutes.use('/establishments/:establishmentId/search', searchRoutes);
apiRoutes.use('/establishments/:establishmentId/waiters', waiterRoutes);
apiRoutes.use('/establishments/:establishmentId/categories', categoryRoutes);
apiRoutes.use('/establishments/:establishmentId/products', productRoutes);
apiRoutes.use('/establishments/:establishmentId/tables', tableRoutes);
apiRoutes.use('/invitations', invitationRoutes);
apiRoutes.use('/waiter', waiterSpaceRoutes);
apiRoutes.use('/establishments/:establishmentId/orders', orderRoutes);
apiRoutes.use('/public/establishments', publicMenuRoutes);
apiRoutes.use('/public/orders', publicOrderRoutes);
apiRoutes.use('/subscription-plans/public', publicPlanRoutes);

apiRoutes.use('/subscription-plans', subscriptionPlanRoutes);
apiRoutes.use('/subscriptions', subscriptionRoutes);
apiRoutes.use('/payment-methods', paymentMethodRoutes);
apiRoutes.use('/payments', paymentRoutes);
apiRoutes.use('/admin/dashboard', dashboardRoutes);

