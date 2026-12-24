import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTables1766500000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE instruments (
        symbol VARCHAR(20) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        sector VARCHAR(50) NOT NULL
      )
    `);

    await queryRunner.query(`
      CREATE TABLE daily_prices (
        symbol VARCHAR(20) NOT NULL REFERENCES instruments(symbol),
        date DATE NOT NULL,
        open NUMERIC(12, 2) NOT NULL CHECK (open > 0),
        high NUMERIC(12, 2) NOT NULL CHECK (high > 0),
        low NUMERIC(12, 2) NOT NULL CHECK (low > 0),
        close NUMERIC(12, 2) NOT NULL CHECK (close > 0),
        volume BIGINT NOT NULL CHECK (volume >= 0),
        PRIMARY KEY (symbol, date),
        CHECK (high >= low)
      )
    `);

    await queryRunner.query(`CREATE INDEX daily_prices_date_idx ON daily_prices (date)`);

    await queryRunner.query(`
      CREATE TABLE watchlist_items (
        symbol VARCHAR(20) PRIMARY KEY REFERENCES instruments(symbol),
        added_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE watchlist_items`);
    await queryRunner.query(`DROP TABLE daily_prices`);
    await queryRunner.query(`DROP TABLE instruments`);
  }
}
