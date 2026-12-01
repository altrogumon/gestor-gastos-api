# Proyecto final Taller de billeteras

**Presentado por Alvaro Troche Gutierrez**

Proyecto del Módulo III de Programación Backend Moderna. La API permite gestionar ingresos, egresos y presupuestos, registrar tipos de cambio por fecha y consultar reportes y auditorías.

La rama `parte-1` contiene el primer entregable con Express y la ruta de estado. La rama `main` contiene el proyecto completo con el taller de billeteras. La rama `proyecto-final-anterior` conserva la entrega anterior. El código de partida es el [gestor de gastos de las clases](https://github.com/loquendo2309/manager-expense-api). Esta versión aplica permisos de administrador a los tipos de cambio compartidos y valida la propiedad de categorías y transacciones.

## Instalación

1. Instala Node.js 22.12 o superior y ten acceso a MongoDB y MySQL.
2. Crea una base de datos vacía en MySQL con `CREATE DATABASE bd_gastos CHARACTER SET utf8mb4;`. Usa un usuario con permisos para crear tablas y operar sobre esa base.
3. Desde PowerShell, ejecuta lo siguiente. Configura `.env` antes de ejecutar la última línea.

```powershell
npm ci
Copy-Item envexample .env
npm start
```

En `.env`, configura `MONGO_URI` y los parámetros `MYSQL_*`. Genera un valor para `JWT_SECRET` con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. El ejemplo de conexión de MongoDB apunta a un servidor local. La aplicación crea las tablas de MySQL y carga categorías y monedas iniciales al arrancar. Los tipos de cambio iniciales son datos de ejemplo aplicables desde su fecha de carga.

## Probar desde Swagger

1. Abre [Swagger UI](http://localhost:3000/api-docs/). La especificación JSON está en `/api-docs.json`.
2. Ejecuta `POST /auth/register` y `POST /auth/login` con el mismo correo y contraseña. Copia el token e introdúcelo en **Authorize**.
3. Consulta `GET /categories` y toma el ID de una categoría `EXPENSE`. Ejecuta `POST /budgets` con ese ID, el mes y año actuales, y un límite de 100.
4. Ejecuta `POST /transactions` con ese ID, `type: "EXPENSE"`, `amount: 40` y `currency: "BOB"`. Si omites la fecha, se usa la fecha UTC del servidor.
5. Consulta `GET /budgets` para ver el gasto y el saldo disponible, y `GET /reports/summary` para revisar el balance. `GET /reports/audits` muestra las operaciones auditadas de tu usuario.

Las rutas de la API usan el prefijo `/api/v1`. `GET /health` y las rutas de registro e inicio de sesión son públicas. Las demás requieren JWT. Para probar `POST /currencies`, asigna el rol `admin` a una cuenta de desarrollo desde MongoDB y vuelve a iniciar sesión. Por ejemplo, en `mongosh` conectado a la base del proyecto, usa `db.users.updateOne({ email: "tu-correo-de-prueba@example.com" }, { $set: { role: "admin" } })`.

## Arquitectura

| Capa | Responsabilidad |
| --- | --- |
| `domain` | Entidades como usuario, transacción, moneda, categoría y presupuesto |
| `application` | Casos de uso para acceso, gastos, presupuestos y reportes |
| `infrastructure` | Repositorios MongoDB y MySQL, bcrypt, JWT y configuración de Swagger |
| `presentation` | Rutas Express, controladores y middleware de autenticación, roles y registro de solicitudes |

MongoDB guarda usuarios y tipos de cambio. MySQL guarda billeteras, categorías, transacciones, presupuestos y auditorías.


## Cómo se conectan las partes del proyecto

Puedes seguir el ejemplo de registrar un gasto en este orden:

1. **Express y rutas.** En `src/app.js`, Express conecta el prefijo `/api/v1/transactions` con `transaction.routes.js`. Ahí se define qué pasa cuando llega una solicitud `POST`.
2. **Middleware.** Antes de registrar el gasto, `auth.middleware.js` valida el token del inicio de sesión. La API usa el usuario del token para asociar el gasto a su cuenta.
3. **Controlador y caso de uso.** `transaction.controller.js` recibe la solicitud y llama a `transaction.service.js`. El servicio verifica la categoría, calcula el importe convertido y pide al repositorio que guarde la transacción.
4. **Persistencia.** El repositorio de transacciones guarda el gasto en MySQL. El repositorio de monedas consulta en MongoDB el tipo de cambio que usa el servicio.
5. **Documentación.** En Swagger puedes enviar esa misma solicitud y ver la respuesta. También puedes probar el permiso de administrador intentando guardar un tipo de cambio con una cuenta común. La API debe devolver HTTP 403.

La estructura de cuatro capas corresponde a Clean Architecture en la consigna. El dominio contiene las entidades, la aplicación contiene los casos de uso, la presentación atiende las solicitudes HTTP y la infraestructura conecta las bases de datos y las bibliotecas externas.

### Ejemplo para comprobar el resultado

Si el presupuesto de Alimentación es de 100 Bs y registras un gasto de 40 Bs en esa categoría para el mismo mes, `GET /budgets` debería mostrar 40 Bs gastados y 60 Bs disponibles. Usa la fecha de hoy para el gasto y el mes correspondiente al crear el presupuesto.

## Taller de billeteras

Consulta [GUIA-TALLER.md](GUIA-TALLER.md) para ver los cuatro ejercicios y probarlos paso a paso. La API agrega POST y GET /wallets, DELETE /wallets/{id}, walletId opcional y GET /transactions/{id}/public. Los comprobantes son privados por defecto. Para compartir uno guarda isPrivate en false.
