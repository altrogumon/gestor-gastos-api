import 'dotenv/config';
import { Sequelize, DataTypes } from "sequelize";


const rawHost = process.env.MYSQL_HOST || "127.0.0.1";
const [host, portFromHost] = rawHost.split(":");
const port = Number(process.env.MYSQL_PORT || portFromHost || 3306);
const database = process.env.MYSQL_DB;
const user = process.env.MYSQL_USER;
const password = process.env.MYSQL_PASSWORD;

const sequelize = new Sequelize(database, user, password, {
    host,
    port,
    dialect: "mysql",
    logging: false
});

export const connectMysql = async () => {
    try {
        await sequelize.authenticate();
        await sequelize.sync();
        // sync crea tablas nuevas. Estas columnas también se agregan a instalaciones anteriores.
        const query = sequelize.getQueryInterface();
        const columns = await query.describeTable("Transactions");
        if (!columns.walletId) {
            await query.addColumn("Transactions", "walletId", {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: { model: "Wallets", key: "id" },
                onDelete: "SET NULL",
                onUpdate: "CASCADE"
            });
        }
        if (!columns.isPrivate) {
            await query.addColumn("Transactions", "isPrivate", {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true
            });
        }
        console.log("Connected to MySQL");
    } catch (error) {
        console.error("Error connecting to MySQL:", error);
        process.exit(1);
    }
};

export default sequelize;
