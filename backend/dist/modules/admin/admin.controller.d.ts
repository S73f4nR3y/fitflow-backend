import { User } from '../users/entities/user.entity';
import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getStats(): Promise<{
        totalUsers: number;
        totalInstructors: number;
        totalClients: number;
        pendingInstructors: number;
    }>;
    getAllUsers(): Promise<User[]>;
    getPendingInstructors(): Promise<User[]>;
    createInstructor(dto: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
    }): Promise<User>;
    createUser(dto: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: string;
    }): Promise<User>;
    approveInstructor(userId: string): Promise<User>;
    suspendInstructor(userId: string): Promise<User>;
}
