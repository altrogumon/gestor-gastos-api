import TransactionEntity from "../../domain/entities/transaction.entity.js";
import AuditEntity from "../../domain/entities/audit.entity.js";

export default class TransactionService {
    constructor(transactionRepository, currencyRepository, categoryRepository, budgetRepository = null, auditRepository = null, walletRepository = null) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.currencyRepository = currencyRepository;
        this.categoryRepository = categoryRepository;
        this.budgetRepository = budgetRepository;
        this.auditRepository = auditRepository;
    }

    async validateWallet(walletId, userId) {
        if (walletId === null) return;
        if (!Number.isSafeInteger(walletId) || walletId <= 0) {
            throw new Error("walletId debe ser un entero positivo o null");
        }
        const wallet = await this.walletRepository?.findById(walletId);
        if (!wallet || wallet.userId !== userId) {
            throw new Error("Billetera no encontrada para este usuario");
        }
    }

    validatePrivacy(isPrivate) {
        if (typeof isPrivate !== "boolean") {
            throw new Error("isPrivate debe ser true o false");
        }
    }

    async getPublicReceipt(id) {
        const transaction = await this.transactionRepository.findById(id);
        if (!transaction) {
            throw Object.assign(new Error("Transacción no encontrada"), { status: 404 });
        }
        if (transaction.isPrivate !== false && transaction.isPrivate !== 0) {
            throw Object.assign(new Error("El comprobante es privado"), { status: 403 });
        }
        const { type, amount, currency, description, date, convertedAmount } = transaction;
        return { id: transaction.id, type, amount, currency, description, date, convertedAmount };
    }

    async createTransaction(data) {
        await this.validateWallet(data.walletId ?? null, data.userId);
        this.validatePrivacy(data.isPrivate === undefined ? true : data.isPrivate);
        if (!data.type || !data.amount || !data.categoryId || !data.userId) {
            throw new Error("Type, amount, categoryId and userId are required");
        }
        if (!Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0) {
            throw new Error("Amount must be greater than zero");
        }

        const category = await this.categoryRepository.findById(data.categoryId);
        if (!category || (!category.isDefault && category.userId !== data.userId)) {
            throw new Error("Category not found");
        }
        if (category.type !== data.type) {
            throw new Error(`Category type mismatch: category is ${category.type}`);
        }

        const txDate = data.date || new Date().toISOString().split("T")[0];
        const currencyCode = (data.currency || "BOB").toUpperCase();

        const rateRecord = await this.currencyRepository.findByCodeAndDate(currencyCode, txDate);
        if (!rateRecord) {
            throw new Error(`Exchange rate not found for currency ${currencyCode} on date ${txDate}`);
        }

        const transaction = new TransactionEntity({
            ...data,
            convertedAmount: undefined,
            currency: currencyCode,
            date: txDate,
            exchangeRate: rateRecord.exchangeRate,
            exchangeRateDate: rateRecord.date,
            currencyRateId: String(rateRecord._id || rateRecord.id)
        });

        const savedTransaction = await this.transactionRepository.save(transaction);

        if (this.auditRepository) {
            const audit = new AuditEntity({
                action: "CREATE_TRANSACTION",
                entity: "TRANSACTION",
                entityId: savedTransaction.id,
                details: savedTransaction,
                userId: data.userId
            });
            await this.auditRepository.save(audit);
        }

        let budgetAlert = null;
        if (transaction.type === "EXPENSE" && this.budgetRepository) {
            const [year, month] = txDate.split("-").map(Number);
            const budget = await this.budgetRepository.findByCategoryAndPeriod(
                data.userId,
                data.categoryId,
                month,
                year
            );
            if (budget) {
                const totalSpent = await this.transactionRepository.sumExpensesByCategoryAndMonth(
                    data.userId,
                    data.categoryId,
                    month,
                    year
                );
                budgetAlert = {
                    amountLimit: Number(budget.amountLimit),
                    totalSpent: Number(totalSpent),
                    exceeded: Number(totalSpent) > Number(budget.amountLimit)
                };
            }
        }

        return {
            ...savedTransaction,
            budgetAlert
        };
    }

    async getTransactionsByUserId(userId) {
        return await this.transactionRepository.findByUserId(userId);
    }

    async updateTransaction(id, data, userId) {
        const existing = await this.transactionRepository.findById(id);
        if (!existing) throw new Error("Transaction not found");
        if (existing.userId !== userId) {
            throw new Error("Unauthorized: You can only update your own transactions");
        }

        const walletId = data.walletId === undefined ? (existing.walletId ?? null) : data.walletId;
        const isPrivate = data.isPrivate === undefined ? (existing.isPrivate ?? true) : data.isPrivate;
        await this.validateWallet(walletId, userId);
        this.validatePrivacy(isPrivate);
        const txDate = data.date || existing.date;
        const currencyCode = (data.currency || existing.currency).toUpperCase();
        const amount = data.amount !== undefined ? Number(data.amount) : Number(existing.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Amount must be greater than zero");
        }

        const categoryId = data.categoryId ?? existing.categoryId;
        const type = data.type ?? existing.type;
        const category = await this.categoryRepository.findById(categoryId);
        if (!category || (!category.isDefault && category.userId !== userId)) {
            throw new Error("Category not found");
        }
        if (category.type !== type) {
            throw new Error(`Category type mismatch: category is ${category.type}`);
        }

        const rateRecord = await this.currencyRepository.findByCodeAndDate(currencyCode, txDate);
        if (!rateRecord) {
            throw new Error(`Exchange rate not found for currency ${currencyCode} on date ${txDate}`);
        }

        const updatedPayload = {
            walletId,
            isPrivate,
            type,
            categoryId,
            description: data.description ?? existing.description,
            amount,
            currency: currencyCode,
            date: txDate,
            exchangeRate: rateRecord.exchangeRate,
            exchangeRateDate: rateRecord.date,
            currencyRateId: String(rateRecord._id || rateRecord.id),
            convertedAmount: Number((amount * Number(rateRecord.exchangeRate)).toFixed(2))
        };

        const updated = await this.transactionRepository.update(id, updatedPayload);

        if (this.auditRepository) {
            await this.auditRepository.save(new AuditEntity({
                action: "UPDATE_TRANSACTION",
                entity: "TRANSACTION",
                entityId: id,
                details: { previous: existing, updated },
                userId
            }));
        }

        return updated;
    }

    async deleteTransaction(id, userId) {
        const existing = await this.transactionRepository.findById(id);
        if (!existing) throw new Error("Transaction not found");
        if (existing.userId !== userId) {
            throw new Error("Unauthorized: You can only delete your own transactions");
        }

        await this.transactionRepository.delete(id);

        if (this.auditRepository) {
            await this.auditRepository.save(new AuditEntity({
                action: "DELETE_TRANSACTION",
                entity: "TRANSACTION",
                entityId: id,
                details: existing,
                userId
            }));
        }

        return { message: "Transaction deleted successfully" };
    }
}
