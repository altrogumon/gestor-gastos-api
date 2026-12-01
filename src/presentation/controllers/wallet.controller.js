export default class WalletController {
    constructor(walletService) {
        this.walletService = walletService;
    }

    create = async (req, res) => {
        const wallet = await this.walletService.createWallet({ ...req.body, userId: req.user.id });
        res.status(201).json(wallet);
    };

    list = async (req, res) => {
        res.json(await this.walletService.getWallets(req.user.id));
    };

    delete = async (req, res) => {
        res.json(await this.walletService.deleteWallet(req.params.id, req.user.id));
    };
}
