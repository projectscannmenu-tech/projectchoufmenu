import 'dotenv/config';

const { MONGODB_URI, MONGODB_DB_NAME } = process.env;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI must be set to run migrations.');
}

const uri = new URL(MONGODB_URI);
const databaseName = MONGODB_DB_NAME
  || decodeURIComponent(uri.pathname.replace(/^\/+/, ''))
  || 'test';

export default {
  mongodb: {
    url: MONGODB_URI,
    databaseName,
    options: {},
  },
  migrationsDir: 'migrations',
  changelogCollectionName: 'changelog',
  lockCollectionName: 'changelog_lock',
  lockTtl: 0,
  moduleSystem: 'esm',
};

