# Presentación del taller de billeteras

Presentado por Alvaro Troche Gutierrez

En este trabajo presento la continuación del gestor de gastos del Módulo III. A partir del proyecto trabajado en clase, incorporé las billeteras, su relación con las transacciones y la consulta de comprobantes mediante un enlace público. También mantuve el permiso de administrador para registrar los tipos de cambio.

## Preparación del proyecto

Para ejecutar el proyecto utilizo Node.js 22.12 o superior, MySQL y MongoDB. Primero instalo las dependencias con npm ci, copio envexample a un archivo .env y completo los datos de conexión y JWT_SECRET. Después inicio el servidor con npm start.

Si utilizo la base de datos de la entrega anterior, la aplicación crea la tabla Wallets y agrega walletId e isPrivate a Transactions cuando faltan. Para esa actualización, el usuario de MySQL necesita permisos CREATE y ALTER. El primer arranque se realiza con una sola instancia de la aplicación.

## Ejercicio 1 Creación de billeteras

Agregué la entidad Wallet siguiendo la misma organización de capas utilizada en Category y Transaction. Cada billetera guarda su nombre y el usuario al que pertenece. Por ejemplo, puedo registrar una billetera llamada Efectivo o Banco Nacional.

La solicitud pasa por la ruta, el controlador y el servicio, hasta llegar al repositorio que guarda los datos en MySQL. El servicio valida el nombre y las rutas requieren que el usuario haya iniciado sesión.

Para mostrar el funcionamiento desde Swagger sigo este recorrido.

1. Abro http://localhost:3000/api-docs/, registro una cuenta e inicio sesión.
2. Coloco el token en la opción Authorize.
3. Creo una billetera con POST /wallets y el cuerpo {"name":"Efectivo"}.
4. Consulto GET /wallets para obtener las billeteras de esa cuenta.
5. Utilizo DELETE /wallets/{id} para eliminar una billetera propia.

Cada usuario accede a sus propias billeteras. Si intenta eliminar una billetera de otra cuenta, la API responde con 404. Al eliminar una billetera, sus transacciones se conservan y walletId queda en null.

## Ejercicio 2 Relación entre transacciones y billeteras

Incorporé el campo opcional walletId a Transaction para indicar desde qué billetera se realizó un gasto o se recibió un ingreso. El servicio comprueba que la billetera pertenezca al usuario que está realizando la operación.

Este es un ejemplo del cuerpo que envío a POST /transactions. Antes consulto GET /categories para elegir una categoría EXPENSE y GET /wallets para obtener el identificador de mi billetera. Los identificadores del ejemplo deben reemplazarse por los que existan en la base de datos.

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

También puedo registrar una transacción omitiendo walletId. En ese caso queda sin billetera asociada. Las transacciones anteriores conservan sus datos y reciben null en ese campo.

Al actualizar una transacción con PUT /transactions/{id}, puedo cambiar solamente el importe y conservar su billetera y privacidad. Si envío {"walletId":null}, retiro la asociación.

## Ejercicio 3 Consulta de un comprobante público

Agregué GET /api/v1/transactions/{id}/public para consultar un comprobante mediante un enlace sin iniciar sesión. La respuesta muestra el identificador, la fecha, el tipo de operación, la descripción, el importe, la moneda y el importe convertido.

Para mostrar este ejercicio utilizo una transacción con isPrivate en false y abro el siguiente enlace, reemplazando ID por su identificador.

```text
http://localhost:3000/api/v1/transactions/ID/public
```

El resultado esperado es una respuesta 200 con los datos del comprobante. Después puedo actualizar la misma transacción con {"isPrivate":true}, utilizando mi token. Al volver a consultar el enlace público, la API debe responder con 403. Si el identificador no existe, responde con 404.

En esta versión decidí que los comprobantes sean privados por defecto, incluidas las transacciones anteriores. Para compartir uno debo guardar expresamente isPrivate en false. Una vez habilitado como público, cualquier persona que conozca el enlace puede consultarlo.

## Ejercicio 4 Permisos para los tipos de cambio

POST /currencies ya contaba con la restricción al rol administrador en la entrega anterior. Para este taller mantuve authMiddleware y roleMiddleware(["admin"]) y agregué su comprobación a las pruebas.

El comportamiento esperado es el siguiente.

- Sin token, la API responde con 401.
- Con una cuenta de rol user, responde con 403.
- Con una cuenta de rol admin y datos válidos, permite registrar o actualizar el tipo de cambio y responde con 201.

Para preparar una cuenta administradora en la base de desarrollo, el rol se cambia desde MongoDB siguiendo el ejemplo del README. Después es necesario volver a iniciar sesión para obtener un token con el rol actualizado.

## Comprobación y entrega

El proyecto incluye cinco pruebas automatizadas que se ejecutan con npm test. Comprueban la compatibilidad con transacciones anteriores, las operaciones de billeteras, los permisos, las actualizaciones parciales y el acceso público. Las cinco pruebas pasaron utilizando repositorios simulados.

Queda pendiente comprobar la creación de tablas, la actualización de la base anterior y el guardado con MySQL real.

Comparto el código y los cambios de este taller en mi repositorio.

[Repositorio del proyecto](https://github.com/altrogumon/gestor-gastos-api)

La rama main contiene este taller, proyecto-final-anterior conserva la entrega anterior y parte-1 contiene el avance inicial.
