export const OrderStatus = Object.freeze({
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  PREPARING: 'Preparing',
  READY: 'Ready',
  SERVED: 'Served',
  CANCELLED: 'Cancelled',
});

export const SubscriptionStatus = Object.freeze({
  PENDING: 'Pending',
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
  SUSPENDED: 'Suspended',
  CANCELLED: 'Cancelled',
});

export const SubscriptionPlanStatus = Object.freeze({
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
});

export const PaymentStatus = Object.freeze({
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  REJECTED: 'Rejected',
});

export const PaymentMethodStatus = Object.freeze({
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
});

export const PaymentMethodType = Object.freeze({
  BANK_TRANSFER: 'BankTransfer',
  D17: 'D17',
  OTHER: 'Other',
});

