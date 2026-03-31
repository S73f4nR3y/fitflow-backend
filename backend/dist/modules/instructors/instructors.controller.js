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
exports.InstructorsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_entity_1 = require("../users/entities/user.entity");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const instructors_service_1 = require("./instructors.service");
const class_entity_1 = require("../classes/entities/class.entity");
const bookings_service_1 = require("../bookings/bookings.service");
const class_schedule_entity_1 = require("../classes/entities/class-schedule.entity");
const instructor_dto_1 = require("./dto/instructor.dto");
let InstructorsController = class InstructorsController {
    constructor(instructorsService, classRepository, scheduleRepository, bookingsService) {
        this.instructorsService = instructorsService;
        this.classRepository = classRepository;
        this.scheduleRepository = scheduleRepository;
        this.bookingsService = bookingsService;
    }
    async findAll(specialty) {
        if (specialty) {
            return this.instructorsService.searchBySpecialty(specialty);
        }
        return this.instructorsService.findAll();
    }
    async getMyProfile(req) {
        let instructor = await this.instructorsService.findByUserId(req.user.id);
        if (!instructor) {
            instructor = await this.instructorsService.create({
                userId: req.user.id,
                displayName: `${req.user.firstName} ${req.user.lastName}`.trim(),
            });
        }
        return instructor;
    }
    async getMyClasses(req) {
        console.log('User role:', req.user.role, 'type:', typeof req.user.role);
        if (String(req.user.role) === 'admin' || req.user.role === user_entity_1.UserRole.ADMIN) {
            return this.classRepository.find({ order: { createdAt: 'DESC' } });
        }
        const instructor = await this.instructorsService.findByUserId(req.user.id);
        if (!instructor) {
            throw new common_1.NotFoundException('Instructor profile not found');
        }
        return this.classRepository.find({
            where: { instructorId: instructor.id },
            order: { createdAt: 'DESC' },
        });
    }
    async getMyBookings(req) {
        if (String(req.user.role) === 'admin' || req.user.role === user_entity_1.UserRole.ADMIN) {
            return [];
        }
        const instructor = await this.instructorsService.findByUserId(req.user.id);
        if (!instructor) {
            throw new common_1.NotFoundException('Instructor profile not found');
        }
        return this.bookingsService.findByInstructorId(instructor.id);
    }
    async getMySchedules(req, startDate, endDate) {
        let instructor = await this.instructorsService.findByUserId(req.user.id);
        if (!instructor) {
            instructor = await this.instructorsService.create({
                userId: req.user.id,
                displayName: `${req.user.firstName} ${req.user.lastName}`.trim(),
            });
        }
        return this.scheduleRepository
            .createQueryBuilder('schedule')
            .innerJoinAndSelect('schedule.classEntity', 'class')
            .where('class.instructorId = :instructorId', { instructorId: instructor.id })
            .andWhere('schedule.date >= :startDate', { startDate })
            .andWhere('schedule.date <= :endDate', { endDate })
            .orderBy('schedule.date', 'ASC')
            .addOrderBy('schedule.startTime', 'ASC')
            .getMany();
    }
    async findOne(id) {
        const instructor = await this.instructorsService.findById(id);
        return {
            ...instructor,
            avatarUrl: instructor.user?.avatarUrl || null,
        };
    }
    async create(dto, req) {
        return this.instructorsService.create({
            ...dto,
            userId: req.user.id,
        });
    }
    async updateMyProfile(req, dto) {
        let instructor = await this.instructorsService.findByUserId(req.user.id);
        if (!instructor) {
            instructor = await this.instructorsService.create({
                userId: req.user.id,
                displayName: dto.displayName || `${req.user.firstName} ${req.user.lastName}`.trim(),
                bio: dto.bio,
                photoUrl: dto.photoUrl,
                specialties: dto.specialties,
            });
        }
        else {
            instructor = await this.instructorsService.update(instructor.id, dto);
        }
        return instructor;
    }
    async update(id, dto) {
        return this.instructorsService.update(id, dto);
    }
};
exports.InstructorsController = InstructorsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all instructors' }),
    (0, swagger_1.ApiQuery)({ name: 'specialty', required: false }),
    __param(0, (0, common_1.Query)('specialty')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('my-profile'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.INSTRUCTOR, user_entity_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get my instructor profile' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Get)('my-classes'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.INSTRUCTOR, user_entity_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get instructor classes' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "getMyClasses", null);
__decorate([
    (0, common_1.Get)('my-bookings'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.INSTRUCTOR, user_entity_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get instructor bookings' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "getMyBookings", null);
__decorate([
    (0, common_1.Get)('my-schedules'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.INSTRUCTOR, user_entity_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get instructor schedules with class details' }),
    (0, swagger_1.ApiQuery)({ name: 'startDate', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'endDate', required: true }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "getMySchedules", null);
__decorate([
    (0, common_1.Get)('profile/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get instructor by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.INSTRUCTOR),
    (0, swagger_1.ApiOperation)({ summary: 'Create instructor profile' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [instructor_dto_1.CreateInstructorDto, Object]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)('me'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.INSTRUCTOR, user_entity_1.UserRole.ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update my instructor profile' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, instructor_dto_1.UpdateInstructorDto]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.INSTRUCTOR),
    (0, swagger_1.ApiOperation)({ summary: 'Update instructor profile by ID (admin only)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, instructor_dto_1.UpdateInstructorDto]),
    __metadata("design:returntype", Promise)
], InstructorsController.prototype, "update", null);
exports.InstructorsController = InstructorsController = __decorate([
    (0, swagger_1.ApiTags)('Instructors'),
    (0, common_1.Controller)('instructors'),
    __param(1, (0, typeorm_1.InjectRepository)(class_entity_1.Class)),
    __param(2, (0, typeorm_1.InjectRepository)(class_schedule_entity_1.ClassSchedule)),
    __metadata("design:paramtypes", [instructors_service_1.InstructorsService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        bookings_service_1.BookingsService])
], InstructorsController);
//# sourceMappingURL=instructors.controller.js.map