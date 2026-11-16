import UserEntity from "../../domain/entities/user.entity.js";
import AuditEntity from "../../domain/entities/audit.entity.js";

export default class AuthService {
    constructor(userRepository, hashService, jwtService, auditRepository = null) {
        this.hashService = hashService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.auditRepository = auditRepository;
    }

    async register(data) {
        if (!data.name || !data.email || !data.password) {
            throw new Error("Name, email and password are required");
        }

        const exist = await this.userRepository.findByEmail(data.email);
        if (exist) {
            throw new Error("Email already in use");
        }

        const password = await this.hashService.hash(data.password);
        const newUser = new UserEntity({
            name: data.name,
            email: data.email,
            password,
            baseCurrency: data.baseCurrency
        });
        const savedUser = await this.userRepository.save(newUser);

        if (this.auditRepository && savedUser) {
            const userId = String(savedUser._id || savedUser.id || "new_user");
            await this.auditRepository.save(new AuditEntity({
                action: "REGISTER",
                entity: "USER",
                entityId: userId,
                details: { email: newUser.email, baseCurrency: newUser.baseCurrency },
                userId
            }));
        }

        return { message: "User registered successfully" };
    }

    async login({ email, password }) {
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new Error("Invalid credentials");
        }

        const isMatch = await this.hashService.compare(password, user.password);
        if (!isMatch) {
            throw new Error("Invalid credentials");
        }

        const token = this.jwtService.generateToken({
            id: String(user._id || user.id),
            email: user.email,
            role: user.role,
            baseCurrency: user.baseCurrency || "BOB"
        });

        return { token };
    }
}
