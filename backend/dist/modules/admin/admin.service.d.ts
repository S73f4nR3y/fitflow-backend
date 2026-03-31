import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
export declare class AdminService {
    private userRepository;
    constructor(userRepository: Repository<User>);
    getPendingInstructors(): Promise<User[]>;
    approveInstructor(userId: string): Promise<User>;
    suspendInstructor(userId: string): Promise<User>;
    createInstructor(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
    }): Promise<User>;
    createUser(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: string;
    }): Promise<User>;
    getAllUsers(): Promise<User[]>;
    getStats(): Promise<{
        totalUsers: number;
        totalInstructors: number;
        totalClients: number;
        pendingInstructors: number;
    }>;
}
