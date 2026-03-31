import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
export declare class UsersService {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    create(data: Partial<User>): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User>;
    findAll(): Promise<User[]>;
    update(id: string, data: Partial<User>): Promise<User>;
    updatePassword(id: string, newPassword: string): Promise<void>;
    softDelete(id: string): Promise<void>;
    findByStripeCustomerId(stripeCustomerId: string): Promise<User | null>;
}
