import app from './app.js';
import { connectMongo } from './infrastructure/database/mongo/connection.js';
import { connectMysql } from './infrastructure/database/mysql/connection.js';
import CurrencyMongoRepository from './infrastructure/database/mongo/currency.mongo.repository.js';
import CategoryMySQLRepository from './infrastructure/database/mysql/category.mysql.repository.js';

for (const key of ["MONGO_URI", "MYSQL_DB", "MYSQL_USER", "JWT_SECRET"]) {
    if (!process.env[key]?.trim()) {
        console.error(`Configura ${key} en el archivo .env.`);
        process.exit(1);
    }
}

await connectMongo();
await connectMysql();

// Ejecución de datos semilla para monedas (MongoDB) y categorías (MySQL)
const currencyRepo = new CurrencyMongoRepository();
const categoryRepo = new CategoryMySQLRepository();
await currencyRepo.seedCurrencies();
await categoryRepo.seedCategories();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
