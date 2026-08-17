const sharedConfig = {
  client: process.env.DATABASE_URL ? 'pg' : 'sqlite3',
  connection: process.env.DATABASE_URL || {
    filename: './dev.sqlite3'
  },
  useNullAsDefault: true,
  migrations: {
    directory: './migrations'
  },
  seeds: {
    directory: './seeds'
  },
  ...(process.env.DATABASE_URL && {
    ssl: { rejectUnauthorized: false }
  })
};

module.exports = {
  development: sharedConfig,
  production: sharedConfig
};
