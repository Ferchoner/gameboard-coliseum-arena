import { DatabaseService } from '../database/database.service.js';
import { UsersService } from '../modules/users/users.service.js';
import { openConsoleApp } from './console-app.js';

/**
 * Orden de consola: elige la cuenta principal (ADR-017, U19).
 *
 *     pnpm admin:principal <usuario>
 *
 * La cuenta principal es una administradora que nadie puede suspender ni
 * dejar sin el rol, para que la administración no quede bloqueada. Solo
 * hay una: la que lo era deja de serlo, aunque sigue siendo
 * administradora. Si la cuenta elegida estaba suspendida, se reactiva, así
 * que la orden sirve también para recuperar el control.
 */
const USAGE = 'Uso: pnpm admin:principal <usuario>';

const [username, ...rest] = process.argv.slice(2);
if (!username || rest.length > 0) {
  console.error(USAGE);
  process.exit(1);
}

const app = await openConsoleApp();
try {
  const users = app.get(UsersService);
  const user = await users.findByUsername(username);
  if (!user) {
    console.error(`No existe ninguna cuenta con el nombre de usuario "${username}".`);
    process.exitCode = 1;
  } else if (user.principal) {
    console.log(`La cuenta ${user.username} ya era la principal. No cambia nada.`);
  } else {
    const previous = await app
      .get(DatabaseService)
      .transaction((tx) => users.makePrincipal(user.id, tx));
    const changes = [
      user.role === 'ADMIN' ? null : `pasa del rol ${user.role} al rol ADMIN`,
      user.status === 'ACTIVE' ? null : 'se reactiva',
    ].filter((change) => change !== null);
    console.log(
      `La cuenta ${user.username} es ahora la principal${changes.length > 0 ? `: ${changes.join(' y ')}` : ''}.`,
    );
    if (previous) {
      console.log(
        `La cuenta ${previous.username} deja de ser la principal y sigue con el rol ADMIN.`,
      );
    }
  }
} catch (error) {
  console.error('No se pudo elegir la cuenta principal.');
  console.error(error);
  process.exitCode = 1;
} finally {
  await app.close();
}
