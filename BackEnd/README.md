# MenuDigital Backend

Node.js/Express REST API foundation for the QR menu platform. This is a progressive template, not a feature-complete production application: authentication, initial admin provisioning, manager approval and establishment ownership workflows are implemented; other sprint endpoints are routed, validated where the contract is known, and return an explicit `501 Not Implemented` until their business rules are added.

## Architecture

The application uses JavaScript ES modules and a feature-oriented, layered structure:

- `src/config/`: validated environment, MongoDB, Cloudinary and Pino configuration.
- `src/modules/<feature>/`: Mongoose model, routes, controller, service, repository and Zod validator.
- `src/middlewares/`: bearer authentication, role/establishment authorization, validation, upload, not-found and error handling.
- `src/shared/`: roles/statuses, application errors and reusable helpers.
- `src/routes/index.js`: central `/api/v1` route registration.
- `migrations/`: `migrate-mongo` migrations using the MongoDB native driver (separate from Mongoose models).
- `seeds/`: intentionally contains no initial/demo account data.
- `tests/unit/` and `tests/integration/`: Jest and Supertest examples.

Controllers adapt HTTP input/output. Business rules belong in services; repositories own database access. Nested manager/waiter routes first resolve and authorize the requested establishment instead of trusting an ID from the caller.

## Requirements and installation

- Node.js 20 or newer
- MongoDB Atlas (or a compatible MongoDB deployment)

From this directory:

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set the values in `.env` before starting the API. Do not commit `.env` or use real credentials in tests. `JWT_SECRET` must be at least 32 characters; generate a private random value for each environment. Cloudinary values are optional until image upload is implemented, but either all three Cloudinary settings must be supplied or none.

## Environment configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production` |
| `PORT` | No | HTTP port (default `5000`) |
| `MONGODB_USERNAME` | No | Optional separate Atlas username variable; the connection uses `MONGODB_URI` |
| `MONGODB_PASSWORD` | No | Optional separate Atlas password variable; the connection uses `MONGODB_URI` |
| `MONGODB_URI` | Yes | Atlas connection URI |
| `MONGODB_DB_NAME` | No | Optional database override; otherwise the URI database is used, or MongoDB's `test` default |
| `JWT_SECRET` | Yes | Secret used to sign access tokens (minimum 32 characters) |
| `JWT_EXPIRES_IN` | No | JWT lifetime (default `1d`) |
| `BCRYPT_SALT_ROUNDS` | No | bcrypt work factor (default `12`, allowed `10`–`15`) |
| `CLIENT_URL` | No | Frontend origin (default `http://localhost:5173`) |
| `CORS_ORIGINS` | No | Optional comma-separated CORS override; defaults to `CLIENT_URL` |
| `RATE_LIMIT_WINDOW_MS` | No | Global rate-limit window in milliseconds |
| `RATE_LIMIT_MAX` | No | Requests allowed per IP per window |
| `CLOUDINARY_CLOUD_NAME` | Optional | Cloudinary account name |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret |
| `LOG_LEVEL` | No | Pino level |

`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME` and optional `ADMIN_PHONE` are read only by the one-time admin bootstrap command; they are not required by normal API startup.

`src/config/env.js` validates configuration during application startup. The connection URI and credentials are never included in connection or request logs. The HTTP application can be imported without opening a database connection; `src/server.js` connects to MongoDB before listening.

## Database and migrations

Mongoose defines schemas, references, timestamps and development indexes. In production, automatic index creation is disabled; apply reviewed migrations before deploying the application. Migrations use `migrate-mongo` and its native MongoDB driver, not Mongoose model definitions.

The root `package.json` sets `"type": "module"`. `migrate-mongo` 14 supports ESM configuration and migrations; `migrate-mongo-config.js` explicitly declares `moduleSystem: 'esm'`, and migration files use named `up`/`down` exports.

After setting `MONGODB_URI` (and optionally `MONGODB_DB_NAME`):

```powershell
npm run migrate:status
npm run migrate:up
npm run migrate:status
```

Create a migration:

```powershell
npm run migrate:create -- add-descriptive-change
```

The initial migration creates indexes for the documented collections. The following example migration adds an index for establishment/category/availability menu queries. To roll back the latest applied migration:

```powershell
npm run migrate:down
```

Migrations are ordered and recorded in the `changelog` collection. Do not edit an applied migration; create a new forward migration instead. `down` only reverses the most recently applied migration. Review unique-index creation against existing data before applying it.

## Real signup and login

The frontend calls this API using `VITE_API_URL` (default `http://localhost:5000/api/v1`). Copy `FrontEnd/.env.example` to `FrontEnd/.env` if the frontend needs a different API address. Keep both `.env` files local and never commit credentials.

Manager signups are saved with `Pending` status. An administrator must activate a manager before that account can log in. Create the first active admin once:

1. Set a new, private `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters), and `ADMIN_FULL_NAME` in `BackEnd/.env`.
2. Ensure the MongoDB cluster is reachable and run `npm run bootstrap:admin` from `BackEnd`.
3. Start the API and frontend. Sign in as the admin, open **Utilisateurs**, and activate pending manager accounts.

The bootstrap command refuses to overwrite an existing account. Admin account listing and manager-status updates are protected by admin bearer authentication.

## Running and testing

```powershell
npm run dev
npm start
npm test
```

The test suite does not require Atlas credentials and does not claim to verify a live database connection. It exercises password hashing, API health, request validation and the standard not-found response. For API exploration, import `postman/MenuDigital.postman_collection.json` into Postman after setting its `baseUrl` to `http://localhost:5000`.

To verify Atlas access in your environment, ensure the machine's public IP is allowed in the Atlas Network Access list, then run `npm start`. A successful connection logs `Connected to MongoDB Atlas` without logging the URI or credentials. In another terminal, request `http://localhost:5000/api/v1/health`. If connection fails, the API reports a sanitized error; check the URI, database user/password, cluster status and Atlas IP allowlist in `.env`/Atlas.

## API modules and sprint mapping

All routes use `/api/v1`. Unless marked public, the routes require a bearer access token. Role labels use the values `Admin`, `Manager`, and `Waiter`. Route placeholders intentionally return `501` and are not represented as working features.

| Module / sprint | Method and path | Access | Validation / intent |
| --- | --- | --- | --- |
| Auth / 1 | `POST /auth/register` | Public | Required name, email and password; creates a pending manager |
| Auth / 1 | `POST /auth/login` | Public | Email and password; only active accounts can log in |
| Auth / 1 | `GET /auth/me` | Any active role | Current authenticated account |
| Users / 1, 4 | `GET /users/managers` | Admin | List manager accounts |
| Users / 1, 4 | `PATCH /users/:userId/status` | Admin | Activate, suspend, or disable a manager account |
| Users / 1, 4 | `GET /users/managers/:userId`, `DELETE /users/:userId` | Admin | Not implemented yet |
| Establishments / 1 | `GET /establishments`, `POST /establishments`, `PATCH /establishments/:establishmentId` | Manager | Establishment data; ownership checked for updates |
| Waiters / 2 | `GET|POST /establishments/:establishmentId/waiters`, `PATCH|DELETE /establishments/:establishmentId/waiters/:userId` | Manager | Account fields/status; establishment scope checked |
| Categories / 2 | `GET|POST /establishments/:establishmentId/categories`, `PATCH|DELETE /establishments/:establishmentId/categories/:categoryId` | Manager or Admin | Category name, description and display order |
| Products / 2 | `GET|POST /establishments/:establishmentId/products`, `PATCH|DELETE /establishments/:establishmentId/products/:productId` | Manager or Admin | Category, name, decimal price, optional image URLs |
| Products / 2 | `PATCH /establishments/:establishmentId/products/:productId/availability` | Manager or Admin | `isAvailable` boolean |
| Tables / QR / 2 | `GET|POST /establishments/:establishmentId/tables`, `PATCH|DELETE /establishments/:establishmentId/tables/:tableId` | Manager or Admin | Table number; unique per establishment |
| Tables / QR / 2 | `GET /establishments/:establishmentId/tables/:tableId/qr` | Manager or Admin | Generate/download QR image |
| Public menu / 3 | `GET /public/establishments/:slug/tables/:tableId/menu` | Public | Establishment/table-scoped menu |
| Public menu / 3 | `GET /public/establishments/:slug/products/:productId` | Public | Product details and availability |
| Orders / 3 | `POST /public/orders` | Public | Table and product IDs/quantities; server computes prices and total |
| Orders / 3, 4 | `GET /establishments/:establishmentId/orders`, `/orders/history`, `/orders/tables/:tableId`, `/orders/:orderId` | Manager, Waiter or Admin | Establishment-scoped order lists/details |
| Orders / 3, 4 | `POST /establishments/:establishmentId/orders/:orderId/accept`, `/reject`; `PATCH .../:orderId/status` | Manager, Waiter or Admin | Status updates; transition rules remain to be implemented |
| Plans / 1, 4 | `GET|POST /subscription-plans`, `PATCH|DELETE /subscription-plans/:planId` | Admin | Offer name, decimal price, duration, features/status |
| Subscriptions / 4 | `GET /subscriptions`, `PATCH /subscriptions/:subscriptionId/status` | Admin | Establishment/plan status management |
| Dashboard / 4 | `GET /admin/dashboard` | Admin | Platform metrics |

There is no persisted cart API in the backlog. The cart remains a client-side selection until `POST /public/orders`; the order endpoint contract accepts product IDs and quantities only, never client-supplied prices or totals.

Example response:

```json
{ "success": true, "message": "Operation successful", "data": {} }
```

Errors use the same envelope with `success: false`, `message`, and an `errors` array. The middleware stack includes Helmet, explicit CORS, Pino HTTP logging, rate limiting, JSON size limits, bearer auth and centralized errors. Uploads use Multer memory storage and are constrained to one image file up to 5 MB; Cloudinary upload workflows are not implemented yet.

## Architecture Decisions and Open Questions

1. **Order statuses conflict.** The backlog lists Pending, Accepted, Rejected, Preparing and Cancelled. The specification lists Pending, Accepted, Preparing, Ready, Served and Cancelled. The schema currently accepts the union; product owners must confirm the final values and allowed transitions before status updates are implemented.
2. **Customer QR/cart behavior is ambiguous.** The specification says a customer can generate a QR code for a selected order, while the backlog describes a table QR and an ordinary order submission. The template supports table QR/menu and order routes but does not invent an order-QR workflow. Cart operations are client-side because no cart persistence/API is specified.
3. **Manager and waiter establishment references differ.** The data-design table describes an establishment ID array on users, while the relationship rules say managers may own multiple establishments and each waiter belongs to one. The schema uses `establishmentIds` for managers and one `establishmentId` for waiters, and validates that role relationship.
4. **Image cardinality and naming differ.** The specification uses an `imageUrl` array for products while backlog stories describe an optional product image. The model keeps `imageUrl` as an array; confirm whether multiple images are intended.
5. **Account removal/history policy is underspecified.** Embedded order item snapshots preserve product names/prices if products are removed. User deletion/retention and historical waiter references are not implemented; confirm whether accounts should be disabled, anonymized or physically deleted.
6. **Subscription lifecycle is partial in the source documents.** Admins manage plans and subscription statuses, but customer enrollment, payment, renewal, expiry automation and how subscription status gates an establishment are not defined. Only documented admin routes are scaffolded.
7. **Initial administrator provisioning is unspecified.** Public registration creates only Pending managers, and login requires Active status. No admin seed/credential is generated. Decide a secure first-admin provisioning process before deployment.
8. **Currency and monetary precision are unspecified.** Prices use MongoDB `Decimal128`; the project must decide currency, display conventions and rounding policy before order calculations are implemented.
9. **Production URL and subscription-plan status vocabulary need confirmation.** The backend generates a unique establishment slug, but the public frontend base URL is not specified. Plan status is represented as Active/Inactive; confirm the intended meaning of the source document's “available/unavailable” status.
