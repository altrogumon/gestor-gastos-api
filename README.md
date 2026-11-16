# Gestor de gastos API

Proyecto del Módulo III de Programación Backend Moderna. La API permite gestionar ingresos, egresos y presupuestos, registrar tipos de cambio por fecha y consultar reportes y auditorías.

La rama `parte-1` contiene el primer entregable con Express y la ruta de estado. La rama `main` contiene el proyecto completo. El código de partida es el [gestor de gastos de las clases](https://github.com/loquendo2309/manager-expense-api). Esta versión aplica permisos de administrador a los tipos de cambio compartidos y valida la propiedad de categorías y transacciones.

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

MongoDB guarda usuarios y tipos de cambio. MySQL guarda categorías, transacciones, presupuestos y auditorías.
