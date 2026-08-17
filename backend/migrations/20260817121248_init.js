/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema
    .createTable('config', (table) => {
      table.increments('version').primary();
      table.json('data').notNullable();
      table.boolean('active').defaultTo(false);
      table.timestamp('created_at').defaultTo(knex.fn.now());
    })
    .createTable('leads', (table) => {
      table.string('id').primary();
      table.integer('config_version').unsigned().references('version').inTable('config');
      table.string('name').notNullable();
      table.string('phone').notNullable();
      table.string('email').notNullable();
      table.json('answers').notNullable();
      table.decimal('estimate_low').notNullable();
      table.decimal('estimate_high').notNullable();
      table.timestamp('captured_at').defaultTo(knex.fn.now());
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema
    .dropTableIfExists('leads')
    .dropTableIfExists('config');
};
