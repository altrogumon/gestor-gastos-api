import test from "node:test";
import assert from "node:assert/strict";
import TransactionService from "../src/application/use-cases/transaction.service.js";
import TransactionEntity from "../src/domain/entities/transaction.entity.js";
import WalletService from "../src/application/use-cases/wallet.service.js";

test("La entidad acepta transacciones anteriores sin billetera", () => {
    const transaction = new TransactionEntity({ amount: 10 });
    assert.equal(transaction.walletId, null);
    assert.equal(transaction.isPrivate, true);
});

test("Las billeteras validan el nombre y limitan las operaciones a su propietario", async () => {
    let saved;
    const service = new WalletService({
        save: async wallet => { saved = wallet; return wallet; },
        findByUserId: async userId => [{ name: "Efectivo", userId }],
        deleteByUser: async (id, userId) => id === "1" && userId === "alvaro"
    });
    await assert.rejects(service.createWallet({ name: "  ", userId: "alvaro" }));
    await service.createWallet({ name: " Efectivo ", userId: "alvaro" });
    assert.equal(saved.name, "Efectivo");
    assert.equal((await service.getWallets("alvaro"))[0].userId, "alvaro");
    await assert.rejects(service.deleteWallet("1", "otro"), { status: 404 });
    await service.deleteWallet("1", "alvaro");
});

test("Crear y actualizar una transacción conserva campos opcionales y valida billeteras", async () => {
    let stored;
    const transactions = {
        save: async data => { stored = { ...data, id: 1 }; return stored; },
        findById: async () => stored,
        update: async (id, data) => { stored = { ...stored, ...data }; return stored; }
    };
    const service = new TransactionService(
        transactions,
        { findByCodeAndDate: async (code, date) => ({ id: "rate", date, exchangeRate: 1 }) },
        { findById: async () => ({ type: "EXPENSE", isDefault: true }) },
        null, null,
        { findById: async id => id === 1 ? { userId: "alvaro" } : { userId: "otro" } }
    );
    const data = { type: "EXPENSE", amount: 10, categoryId: 1, userId: "alvaro" };
    await service.createTransaction(data);
    assert.equal(stored.walletId, null);
    assert.equal(stored.isPrivate, true);
    await assert.rejects(service.createTransaction({ ...data, walletId: 2 }));
    await assert.rejects(service.createTransaction({ ...data, walletId: -1 }));
    await assert.rejects(service.createTransaction({ ...data, isPrivate: "false" }));
    await service.updateTransaction(1, { walletId: 1, isPrivate: false }, "alvaro");
    await service.updateTransaction(1, { description: "Compra" }, "alvaro");
    assert.equal(stored.walletId, 1);
    assert.equal(stored.isPrivate, false);
    await assert.rejects(service.updateTransaction(1, { walletId: 2 }, "alvaro"));
    await assert.rejects(service.updateTransaction(1, { isPrivate: false }, "otro"));
    await service.updateTransaction(1, { walletId: null }, "alvaro");
    assert.equal(stored.walletId, null);
});

test("El comprobante público respeta privacidad y devuelve solamente campos del comprobante", async () => {
    let stored = { id: 1, isPrivate: true, userId: "alvaro", walletId: 2, amount: 10 };
    const service = new TransactionService({ findById: async () => stored });
    await assert.rejects(service.getPublicReceipt(1), { status: 403 });
    stored.isPrivate = false;
    const receipt = await service.getPublicReceipt(1);
    assert.equal(receipt.amount, 10);
    assert.equal("userId" in receipt, false);
    assert.equal("walletId" in receipt, false);
    stored = null;
    await assert.rejects(service.getPublicReceipt(1), { status: 404 });
});
