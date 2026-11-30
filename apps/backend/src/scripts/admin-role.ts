import { USER_ROLES, type UserRole } from '@gameboard/contracts';
import { UsersService } from '../modules/users/users.service.js';
import { openConsoleApp } from './console-app.js';

/**
 * Orden de consola: concede o retira el rol de administrador.
 *
 *     pnpm admin:role <usuario> ADMIN
 *     pnpm admin:role <usuario> USER
 *
 * El rol no se concede por la API (API, decisión A5; ADR-017, U3). El
 * servidor no tiene que estar parado: lee el rol en cada petición, así que
 * el cambio vale desde la siguiente. A la cuenta principal no se le puede
 * retirar (ADR-017, U19).
 */
const USAGE = 'Uso: pnpm admin:role <usuario> ADMIN|USER';

const [username, role] = process.argv.slice(2);
if (!username || !role || !(USER_ROLES as readonly string[]).includes(role)) {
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
  } else if (user.role === role) {
    console.log(`La cuenta ${user.username} ya tenía el rol ${role}. No cambia nada.`);
  } else if (user.principal) {
    console.error(`La cuenta ${user.username} es la principal y no puede dejar de administrar.`);
    console.error('Antes, haz principal a otra cuenta con: pnpm admin:principal <usuario>');
    process.exitCode = 1;
  } else {
    await users.setRole(user.id, role as UserRole);
    console.log(`La cuenta ${user.username} pasa del rol ${user.role} al rol ${role}.`);
  }
} catch (error) {
  console.error('No se pudo cambiar el rol.');
  console.error(error);
  process.exitCode = 1;
} finally {
  await app.close();
}
