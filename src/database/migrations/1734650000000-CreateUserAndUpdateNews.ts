import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateUserAndUpdateNews1734650000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create index on email for faster lookups
    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'IDX_USERS_EMAIL',
        columnNames: ['email'],
      }),
    );

    // Add user_id column to news table (nullable initially for migration)
    await queryRunner.query(`
      ALTER TABLE news ADD COLUMN user_id UUID;
    `);

    // Create a default system user for existing news
    await queryRunner.query(`
      INSERT INTO users (id, email, password, name, created_at, updated_at)
      VALUES (
        uuid_generate_v4(),
        'system@urbanlink.com',
        '$2b$10$YourDefaultHashedPasswordHere123456789012345678901234',
        'System User',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
      ON CONFLICT (email) DO NOTHING;
    `);

    // Update existing news to have the system user
    await queryRunner.query(`
      UPDATE news 
      SET user_id = (SELECT id FROM users WHERE email = 'system@urbanlink.com' LIMIT 1)
      WHERE user_id IS NULL;
    `);

    // Make user_id NOT NULL after migration
    await queryRunner.query(`
      ALTER TABLE news ALTER COLUMN user_id SET NOT NULL;
    `);

    // Create foreign key constraint
    await queryRunner.createForeignKey(
      'news',
      new TableForeignKey({
        name: 'FK_NEWS_USER',
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      }),
    );

    // Create index on user_id for faster joins
    await queryRunner.createIndex(
      'news',
      new TableIndex({
        name: 'IDX_NEWS_USER_ID',
        columnNames: ['user_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key and indexes
    await queryRunner.dropForeignKey('news', 'FK_NEWS_USER');
    await queryRunner.dropIndex('news', 'IDX_NEWS_USER_ID');

    // Drop user_id column from news
    await queryRunner.query(`ALTER TABLE news DROP COLUMN user_id;`);

    // Drop users table indexes and table
    await queryRunner.dropIndex('users', 'IDX_USERS_EMAIL');
    await queryRunner.dropTable('users');
  }
}
