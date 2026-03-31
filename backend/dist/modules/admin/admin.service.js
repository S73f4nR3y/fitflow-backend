"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcrypt");
const user_entity_1 = require("../users/entities/user.entity");
let AdminService = class AdminService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async getPendingInstructors() {
        return this.userRepository.find({
            where: {
                role: user_entity_1.UserRole.INSTRUCTOR,
                instructorStatus: user_entity_1.InstructorStatus.PENDING,
            },
            order: { createdAt: 'DESC' },
        });
    }
    async approveInstructor(userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.role !== user_entity_1.UserRole.INSTRUCTOR) {
            throw new common_1.BadRequestException('User is not an instructor');
        }
        user.instructorStatus = user_entity_1.InstructorStatus.APPROVED;
        return this.userRepository.save(user);
    }
    async suspendInstructor(userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        user.instructorStatus = user_entity_1.InstructorStatus.SUSPENDED;
        return this.userRepository.save(user);
    }
    async createInstructor(data) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = new user_entity_1.User();
        user.email = data.email;
        user.password = hashedPassword;
        user.firstName = data.firstName;
        user.lastName = data.lastName;
        user.role = user_entity_1.UserRole.INSTRUCTOR;
        user.instructorStatus = user_entity_1.InstructorStatus.APPROVED;
        return this.userRepository.save(user);
    }
    async createUser(data) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = new user_entity_1.User();
        user.email = data.email;
        user.password = hashedPassword;
        user.firstName = data.firstName;
        user.lastName = data.lastName;
        user.role = data.role;
        if (data.role === user_entity_1.UserRole.INSTRUCTOR) {
            user.instructorStatus = user_entity_1.InstructorStatus.APPROVED;
        }
        return this.userRepository.save(user);
    }
    async getAllUsers() {
        return this.userRepository.find({
            order: { createdAt: 'DESC' },
        });
    }
    async getStats() {
        const totalUsers = await this.userRepository.count();
        const totalInstructors = await this.userRepository.count({
            where: { role: user_entity_1.UserRole.INSTRUCTOR },
        });
        const totalClients = await this.userRepository.count({
            where: { role: user_entity_1.UserRole.CLIENT },
        });
        const pendingInstructors = await this.userRepository.count({
            where: {
                role: user_entity_1.UserRole.INSTRUCTOR,
                instructorStatus: user_entity_1.InstructorStatus.PENDING,
            },
        });
        return {
            totalUsers,
            totalInstructors,
            totalClients,
            pendingInstructors,
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map