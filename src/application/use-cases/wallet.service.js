import WalletEntity from "../../domain/entities/wallet.entity.js";

export default class WalletService {
    constructor(walletRepository) {
        this.walletRepository = walletRepository;
    }

    async createWallet(data) {
        if (typeof data.name !== "string" || !data.name.trim() || data.name.trim().length > 100) {
            throw Object.assign(new Error("El nombre debe tener entre 1 y 100 caracteres"), { status: 400 });
        }
        return this.walletRepository.save(new WalletEntity({
            name: data.name.trim(),
            userId: data.userId
        }));
    }

    async getWallets(userId) {
        return this.walletRepository.findByUserId(userId);
    }

    async deleteWallet(id, userId) {
        const deleted = await this.walletRepository.deleteByUser(id, userId);
        if (!deleted) {
            throw Object.assign(new Error("Billetera no encontrada"), { status: 404 });
        }
        return { message: "Billetera eliminada" };
    }
}
