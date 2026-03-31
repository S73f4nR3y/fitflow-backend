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
exports.InstructorsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const instructor_entity_1 = require("./entities/instructor.entity");
const class_entity_1 = require("../classes/entities/class.entity");
const booking_entity_1 = require("../bookings/entities/booking.entity");
let InstructorsService = class InstructorsService {
    constructor(instructorRepository) {
        this.instructorRepository = instructorRepository;
    }
    async create(data) {
        const instructor = this.instructorRepository.create(data);
        return this.instructorRepository.save(instructor);
    }
    async findAll(activeOnly = true) {
        return this.instructorRepository.find({
            where: activeOnly ? { isActive: true } : undefined,
            order: { createdAt: 'DESC' },
        });
    }
    async findById(id) {
        const instructor = await this.instructorRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!instructor) {
            throw new common_1.NotFoundException('Instructor not found');
        }
        return instructor;
    }
    async findByUserId(userId) {
        return this.instructorRepository.findOne({ where: { userId } });
    }
    async update(id, data) {
        const instructor = await this.findById(id);
        Object.assign(instructor, data);
        return this.instructorRepository.save(instructor);
    }
    async updateRating(id, rating) {
        const instructor = await this.findById(id);
        instructor.rating = rating;
        await this.instructorRepository.save(instructor);
    }
    async searchBySpecialty(specialty) {
        return this.instructorRepository
            .createQueryBuilder('instructor')
            .where('instructor.specialties LIKE :specialty', { specialty: `%${specialty}%` })
            .andWhere('instructor.isActive = :active', { active: true })
            .getMany();
    }
    async getInstructorBookings(instructorId) {
        const classes = await this.instructorRepository
            .createQueryBuilder('instructor')
            .innerJoin(class_entity_1.Class, 'class', 'class.instructorId = instructor.id')
            .innerJoin(booking_entity_1.Booking, 'booking', 'booking.scheduleId = class.id')
            .where('instructor.id = :id', { id: instructorId })
            .andWhere('booking.status = :status', { status: booking_entity_1.BookingStatus.CONFIRMED })
            .getMany();
        return [];
    }
};
exports.InstructorsService = InstructorsService;
exports.InstructorsService = InstructorsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(instructor_entity_1.Instructor)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InstructorsService);
//# sourceMappingURL=instructors.service.js.map