import test from "node:test";
import assert from "node:assert/strict";

test("Rutas HTTP del taller con repositorios simulados", async () => {
    process.env.JWT_SECRET = "clave-exclusiva-de-pruebas-locales";
    const { default: app } = await import("../src/app.js");
    const { default: Wallet } = await import("../src/infrastructure/database/mysql/wallet.mysql.repository.js");
    const { default: Transaction } = await import("../src/infrastructure/database/mysql/transaction.mysql.repository.js");
    const { default: Currency } = await import("../src/infrastructure/database/mongo/currency.mongo.repository.js");
    const { default: Jwt } = await import("../src/infrastructure/security/jwt.service.js");
    const wallets = [{ id: 1, name: "Efectivo", userId: "alvaro" }];
    let receipt = { id: 1, amount: 20, userId: "alvaro", walletId: 1, isPrivate: false };
    Wallet.prototype.findByUserId = async userId => wallets.filter(wallet => wallet.userId === userId);
    Wallet.prototype.save = async data => ({ id: 2, ...data });
    Wallet.prototype.deleteByUser = async (id, userId) => id === "1" && userId === "alvaro";
    Transaction.prototype.findById = async id => id === "1" ? receipt : null;
    Currency.prototype.saveByDate = async data => data;
    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const base = "http://127.0.0.1:" + server.address().port;
    const user = Jwt.generateToken({ id: "alvaro", role: "user" });
    const other = Jwt.generateToken({ id: "otro", role: "user" });
    const admin = Jwt.generateToken({ id: "admin", role: "admin" });
    async function request(path, status, { method = "GET", token, body } = {}) {
        const response = await fetch(base + path, {
            method,
            headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
            body: JSON.stringify(body)
        });
        assert.equal(response.status, status, path);
        return response.json();
    }
    try {
        await request("/api/v1/wallets", 401);
        const wallet = await request("/api/v1/wallets", 201, {
            method: "POST", token: user, body: { name: "Banco", userId: "otro" }
        });
        assert.equal(wallet.userId, "alvaro");
        await request("/api/v1/wallets", 400, { method: "POST", token: user, body: { name: "" } });
        assert.equal((await request("/api/v1/wallets", 200, { token: user })).length, 1);
        assert.deepEqual(await request("/api/v1/wallets", 200, { token: other }), []);
        await request("/api/v1/wallets/1", 404, { method: "DELETE", token: other });
        await request("/api/v1/wallets/1", 200, { method: "DELETE", token: user });
        const shared = await request("/api/v1/transactions/1/public", 200);
        assert.equal(shared.amount, 20);
        assert.equal("userId" in shared, false);
        receipt.isPrivate = true;
        await request("/api/v1/transactions/1/public", 403);
        await request("/api/v1/transactions/2/public", 404);
        const rate = { code: "USD", name: "Dólar", exchangeRate: 6.96 };
        await request("/api/v1/currencies", 403, { method: "POST", token: user, body: rate });
        const { default: Audit } = await import("../src/infrastructure/database/mysql/audit.mysql.repository.js");
        Audit.prototype.save = async () => {};
        await request("/api/v1/currencies", 201, { method: "POST", token: admin, body: rate });
        const docs = await request("/api-docs.json", 200);
        assert.deepEqual(docs.paths["/transactions/{id}/public"].get.security, []);
        assert.ok(docs.paths["/wallets"].post);
        assert.ok(docs.paths["/wallets/{id}"].delete);
    } finally {
        await new Promise(resolve => server.close(resolve));
    }
});
