import { DataTypes } from "sequelize";
import sequelize from "./connection.js";

export const WalletModel = sequelize.define("Wallet", {
    name: { type: DataTypes.STRING(100), allowNull: false },
    userId: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: true });

export default class WalletMySQLRepository {
    async save(wallet) {
        return (await WalletModel.create(wallet)).toJSON();
    }

    async findByUserId(userId) {
        return WalletModel.findAll({ where: { userId }, order: [["id", "ASC"]] });
    }

    async findById(id) {
        const wallet = await WalletModel.findByPk(id);
        return wallet ? wallet.toJSON() : null;
    }

    async deleteByUser(id, userId) {
        return WalletModel.destroy({ where: { id, userId } });
    }
}
