# Guía del taller de billeteras

Presentado por Alvaro Troche Gutierrez

Este taller amplía el gestor de gastos del Módulo III. Se mantiene el servidor Express y se agregan billeteras, la asociación opcional con transacciones y el comprobante público. El permiso de administrador para tipos de cambio ya estaba aplicado y se verifica nuevamente.

## Preparar el proyecto

Usa Node.js 22.12 o superior, MySQL y MongoDB. Ejecuta npm ci, copia envexample a .env y configura tus conexiones y JWT_SECRET como se explica en README.md. Después ejecuta npm start.

Si continúas con la base de datos anterior, al arrancar se crea Wallets y se agregan walletId e isPrivate a Transactions cuando faltan. Los registros anteriores conservan sus datos, walletId queda en null e isPrivate en true. El usuario de MySQL necesita permisos CREATE y ALTER. Ejecuta una sola instancia durante esta actualización inicial.

## Ejercicio 1

La entidad Wallet contiene el nombre y el propietario de la billetera. WalletService valida el nombre y llama al repositorio MySQL. WalletController recibe la solicitud y wallet.routes.js define las rutas protegidas con JWT.

En http://localhost:3000/api-docs/ registra una cuenta, inicia sesión y coloca el token en Authorize.

1. Ejecuta POST /wallets con {"name":"Efectivo"}. Guarda el id que devuelve.
2. Ejecuta GET /wallets. Debe mostrar tus billeteras.
3. Prueba con otra cuenta. Su listado debe mostrar solamente sus propias billeteras.
4. Ejecuta DELETE /wallets/{id} para eliminar una billetera propia. Una billetera ajena devuelve 404.

Al eliminar una billetera, la clave foránea de MySQL deja walletId en null en sus transacciones. Los comprobantes y los importes se conservan.

## Ejercicio 2

Transaction ahora admite walletId e isPrivate. walletId puede omitirse o ser null. Para asociar una billetera debe ser un entero positivo que pertenezca al usuario del token.

Consulta GET /categories y toma el id de una categoría EXPENSE. Crea una transacción con POST /transactions, usando los identificadores reales de tu base.

```json
{
  "type": "EXPENSE",
  "amount": 40,
  "currency": "BOB",
  "categoryId": 3,
  "description": "Compra de alimentos",
  "walletId": 1,
  "isPrivate": false
}
```

Si creas una transacción omitiendo walletId, se guarda con null. Si actualizas solamente el importe con PUT /transactions/{id}, conserva su billetera y privacidad. Si envías {"walletId":null} se elimina la asociación. El servicio rechaza las billeteras de otro usuario.

## Ejercicio 3

Abre http://localhost:3000/api/v1/transactions/ID/public en el navegador y reemplaza ID por el identificador de la transacción anterior. Debe devolver HTTP 200 con un comprobante JSON sin pedir JWT.

El comprobante muestra identificador, fecha, tipo, descripción, importe, moneda e importe convertido. Para volverlo privado, usa PUT /transactions/{id} con {"isPrivate":true} y tu token. Al abrir nuevamente el enlace público debe devolver 403. Un ID inexistente devuelve 404.

La elección de esta entrega es crear comprobantes privados por defecto. Para compartir uno se envía explícitamente isPrivate false. La ruta usa identificadores numéricos y cualquier persona que conozca el enlace puede consultar un comprobante habilitado como público.

## Ejercicio 4

POST /currencies ejecuta authMiddleware y roleMiddleware(["admin"]). Sin token devuelve 401. Con un token de rol user devuelve 403. Con un token admin y datos válidos permite guardar o actualizar el tipo de cambio y devuelve 201.

Para probar admin en tu base de desarrollo, cambia el rol de tu cuenta en MongoDB como indica el README y vuelve a iniciar sesión. El registro público crea cuentas con rol user.

## Pruebas y entrega

Ejecuta npm test para comprobar la compatibilidad de la entidad, los permisos de billeteras, las actualizaciones parciales, el acceso público y las rutas HTTP. Estas pruebas usan repositorios simulados. La creación de tablas, la actualización de una base anterior y el comportamiento de la clave foránea requieren comprobarse con MySQL real.

Repositorio para presentar en Teams
https://github.com/altrogumon/gestor-gastos-api

La rama main contiene este taller. La rama proyecto-final-anterior conserva el proyecto previo al taller y parte-1 conserva el avance inicial.
