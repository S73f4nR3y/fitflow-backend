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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const booking_entity_1 = require("./entities/booking.entity");
const classes_service_1 = require("../classes/classes.service");
const class_schedule_entity_1 = require("../classes/entities/class-schedule.entity");
let BookingsService = class BookingsService {
    constructor(bookingRepository, scheduleRepository, classesService) {
        this.bookingRepository = bookingRepository;
        this.scheduleRepository = scheduleRepository;
        this.classesService = classesService;
    }
    async create(data) {
        const scheduleEntity = await this.scheduleRepository.findOne({
            where: { id: data.scheduleId },
            relations: ['classEntity'],
        });
        if (!scheduleEntity) {
            throw new common_1.NotFoundException('Schedule not found');
        }
        const existingBooking = await this.bookingRepository.findOne({
            where: { userId: data.userId, scheduleId: data.scheduleId, status: booking_entity_1.BookingStatus.CONFIRMED },
        });
        if (existingBooking) {
            throw new common_1.ConflictException('You already have a booking for this class');
        }
        const classEntity = scheduleEntity.classEntity;
        if (!classEntity) {
            throw new common_1.NotFoundException('Class not found');
        }
        if (scheduleEntity.currentParticipants >= classEntity.maxParticipants) {
            throw new common_1.BadRequestException('Class is fully booked');
        }
        const booking = this.bookingRepository.create({
            ...data,
            status: booking_entity_1.BookingStatus.CONFIRMED,
        });
        const savedBooking = await this.bookingRepository.save(booking);
        await this.classesService.incrementParticipants(data.scheduleId);
        return savedBooking;
    }
    async findByUserId(userId, page, pageSize) {
        const pageNum = page || 1;
        const size = pageSize || 10;
        const skip = (pageNum - 1) * size;
        const [bookings, total] = await this.bookingRepository.findAndCount({
            where: { userId },
            relations: ['schedule', 'schedule.classEntity', 'schedule.classEntity.instructor', 'schedule.classEntity.instructor.user'],
            order: { createdAt: 'ASC' },
            take: size,
            skip: skip,
        });
        return {
            data: bookings,
            total,
            page: pageNum,
            pageSize: size,
            totalPages: Math.ceil(total / size),
        };
    }
    async findById(id) {
        const booking = await this.bookingRepository.findOne({
            where: { id },
            relations: ['user', 'schedule', 'schedule.classEntity', 'schedule.classEntity.instructor'],
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        return booking;
    }
    async cancel(id, userId, reason) {
        const booking = await this.findById(id);
        if (booking.userId !== userId) {
            throw new common_1.BadRequestException('You can only cancel your own bookings');
        }
        if (booking.status === booking_entity_1.BookingStatus.CANCELLED) {
            throw new common_1.BadRequestException('Booking is already cancelled');
        }
        booking.status = booking_entity_1.BookingStatus.CANCELLED;
        booking.cancellationReason = reason || undefined;
        const updatedBooking = await this.bookingRepository.save(booking);
        await this.classesService.decrementParticipants(booking.scheduleId);
        return updatedBooking;
    }
    async markAsCompleted(id) {
        const booking = await this.findById(id);
        booking.status = booking_entity_1.BookingStatus.COMPLETED;
        booking.wasUsed = true;
        return this.bookingRepository.save(booking);
    }
    async getBookingsByScheduleId(scheduleId) {
        return this.bookingRepository.find({
            where: { scheduleId, status: booking_entity_1.BookingStatus.CONFIRMED },
            relations: ['user'],
        });
    }
    async findByInstructorId(instructorId) {
        return this.bookingRepository
            .createQueryBuilder('booking')
            .innerJoin('booking.schedule', 'schedule')
            .innerJoin('schedule.classEntity', 'classEntity')
            .where('classEntity.instructorId = :instructorId', { instructorId })
            .andWhere('booking.status = :status', { status: booking_entity_1.BookingStatus.CONFIRMED })
            .leftJoinAndSelect('booking.user', 'user')
            .leftJoinAndSelect('schedule', 'schedule')
            .leftJoinAndSelect('classEntity', 'classEntity')
            .orderBy('schedule.date', 'ASC')
            .addOrderBy('schedule.startTime', 'ASC')
            .getMany();
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(booking_entity_1.Booking)),
    __param(1, (0, typeorm_1.InjectRepository)(class_schedule_entity_1.ClassSchedule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        classes_service_1.ClassesService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map