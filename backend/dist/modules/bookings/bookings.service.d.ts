import { Repository } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { ClassesService } from '../classes/classes.service';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';
export declare class BookingsService {
    private readonly bookingRepository;
    private readonly scheduleRepository;
    private readonly classesService;
    constructor(bookingRepository: Repository<Booking>, scheduleRepository: Repository<ClassSchedule>, classesService: ClassesService);
    create(data: {
        userId: string;
        scheduleId: string;
        amount: number;
        paymentId?: string;
        stripePaymentIntentId?: string;
    }): Promise<Booking>;
    findByUserId(userId: string, page?: number, pageSize?: number): Promise<any>;
    findById(id: string): Promise<Booking>;
    cancel(id: string, userId: string, reason?: string): Promise<Booking>;
    markAsCompleted(id: string): Promise<Booking>;
    getBookingsByScheduleId(scheduleId: string): Promise<Booking[]>;
    findByInstructorId(instructorId: string): Promise<Booking[]>;
}
