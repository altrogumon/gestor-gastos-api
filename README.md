# Primer entregable

**Presentado por Alvaro Troche Gutierrez**

Primer entregable del Módulo III de Programación Backend Moderna. Levanta un servidor Express y expone una ruta de estado versionada. El caso de uso devuelve el estado y la ruta lo convierte en una respuesta HTTP.

## Ejecutar el avance

Requiere Node.js 22 o superior. Desde PowerShell:

```powershell
npm ci
Copy-Item envexample .env
npm start
```

Abre http://localhost:3000/api/v1/health. La respuesta esperada es HTTP 200 con `status` igual a `OK`.

Referencia del curso: https://github.com/loquendo2309/manager-expense-api
