import app from "./app.js";

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API disponible en http://localhost:${port}/api/v1/health`));
