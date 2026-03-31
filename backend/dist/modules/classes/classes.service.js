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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const class_entity_1 = require("./entities/class.entity");
const class_schedule_entity_1 = require("./entities/class-schedule.entity");
let ClassesService = class ClassesService {
    constructor(classRepository, scheduleRepository) {
        this.classRepository = classRepository;
        this.scheduleRepository = scheduleRepository;
    }
    async create(data) {
        const classEntity = this.classRepository.create(data);
        return this.classRepository.save(classEntity);
    }
    async findAll(filters) {
        const where = {};
        if (filters?.instructorId)
            where.instructorId = filters.instructorId;
        if (filters?.type)
            where.type = filters.type;
        if (filters?.activeOnly !== false)
            where.isActive = true;
        if (filters?.search) {
            where.title = (0, typeorm_2.Like)(`%${filters.search}%`);
        }
        return this.classRepository.find({
            where,
            relations: ['instructor', 'instructor.user'],
            order: { createdAt: 'DESC' },
        });
    }
    async findById(id) {
        const classEntity = await this.classRepository.findOne({
            where: { id },
        });
        if (!classEntity) {
            throw new common_1.NotFoundException('Class not found');
        }
        return classEntity;
    }
    async update(id, data) {
        const classEntity = await this.findById(id);
        Object.assign(classEntity, data);
        return this.classRepository.save(classEntity);
    }
    async createSchedule(scheduleData) {
        const schedule = this.scheduleRepository.create(scheduleData);
        return this.scheduleRepository.save(schedule);
    }
    async findSchedulesByClassId(classId, startDate, endDate) {
        const query = this.scheduleRepository
            .createQueryBuilder('schedule')
            .where('schedule.classId = :classId', { classId })
            .orderBy('schedule.date', 'ASC')
            .addOrderBy('schedule.startTime', 'ASC');
        if (startDate) {
            query.andWhere('schedule.date >= :startDate', { startDate });
        }
        if (endDate) {
            query.andWhere('schedule.date <= :endDate', { endDate });
        }
        return query.getMany();
    }
    async findUpcomingSchedules(startDate, endDate) {
        return this.scheduleRepository
            .createQueryBuilder('schedule')
            .leftJoinAndSelect('schedule.classEntity', 'class')
            .leftJoinAndSelect('class.instructor', 'instructor')
            .leftJoinAndSelect('instructor.user', 'user')
            .where('schedule.date >= :startDate', { startDate })
            .andWhere('schedule.date <= :endDate', { endDate })
            .andWhere('class.isActive = :active', { active: true })
            .orderBy('schedule.date', 'ASC')
            .addOrderBy('schedule.startTime', 'ASC')
            .getMany();
    }
    async updateSchedule(id, data) {
        const schedule = await this.scheduleRepository.findOne({ where: { id } });
        if (!schedule) {
            throw new common_1.NotFoundException('Schedule not found');
        }
        Object.assign(schedule, data);
        return this.scheduleRepository.save(schedule);
    }
    async incrementParticipants(scheduleId) {
        await this.scheduleRepository.increment({ id: scheduleId }, 'currentParticipants', 1);
    }
    async decrementParticipants(scheduleId) {
        await this.scheduleRepository.decrement({ id: scheduleId }, 'currentParticipants', 1);
    }
    async delete(id) {
        const classEntity = await this.classRepository.findOne({ where: { id } });
        if (!classEntity) {
            throw new common_1.NotFoundException('Class not found');
        }
        const schedules = await this.scheduleRepository.find({
            where: { classId: id },
            relations: ['bookings'],
        });
        const hasReservations = schedules.some(s => s.bookings?.length > 0);
        if (hasReservations) {
            throw new common_1.BadRequestException('No se puede eliminar la clase porque tiene reservas. Cancela las reservas primero.');
        }
        await this.scheduleRepository.delete({ classId: id });
        await this.classRepository.delete({ id });
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(class_entity_1.Class)),
    __param(1, (0, typeorm_1.InjectRepository)(class_schedule_entity_1.ClassSchedule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ClassesService);
//# sourceMappingURL=classes.service.js.map