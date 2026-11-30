import { USER_ROLES, USER_STATUSES } from '@gameboard/contracts';
import { sql } from 'drizzle-orm';
import { boolean, check, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** La cuenta: credenciales, estado y rol (modelo de datos, sección 3.1). */
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    /** Se guarda en minúsculas. */
    email: text('email').notNull(),
    username: text('username').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role', { enum: USER_ROLES }).notNull().default('USER'),
    status: text('status', { enum: USER_STATUSES }).notNull().default('ACTIVE'),
    /**
     * La cuenta principal: una administradora que nadie puede suspender ni
     * dejar sin el rol, para que la administración no quede bloqueada. Se
     * elige con `pnpm admin:principal` (ADR-017, U19).
     */
    isPrincipal: boolean('is_principal').notNull().default(false),
    /** Reservado. La verificación de correo es posterior al MVP. */
    emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('users_email_unique').on(table.email),
    // El nombre de usuario es único sin distinguir mayúsculas de minúsculas.
    uniqueIndex('users_username_unique').on(sql`lower(${table.username})`),
    check('users_email_lowercase', sql`${table.email} = lower(${table.email})`),
    check('users_role_valid', sql`${table.role} in ('USER', 'ADMIN')`),
    check('users_status_valid', sql`${table.status} in ('ACTIVE', 'SUSPENDED')`),
    // Una sola cuenta principal, siempre administradora y activa.
    uniqueIndex('users_principal_unique')
      .on(table.isPrincipal)
      .where(sql`${table.isPrincipal}`),
    check(
      'users_principal_admin_active',
      sql`not ${table.isPrincipal} or (${table.role} = 'ADMIN' and ${table.status} = 'ACTIVE')`,
    ),
  ],
);
