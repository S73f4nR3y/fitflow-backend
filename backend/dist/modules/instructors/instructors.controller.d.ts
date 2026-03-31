import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { InstructorsService } from './instructors.service';
import { Class } from '../classes/entities/class.entity';
import { BookingsService } from '../bookings/bookings.service';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';
import { CreateInstructorDto, UpdateInstructorDto } from './dto/instructor.dto';
export declare class InstructorsController {
    private readonly instructorsService;
    private readonly classRepository;
    private readonly scheduleRepository;
    private readonly bookingsService;
    constructor(instructorsService: InstructorsService, classRepository: Repository<Class>, scheduleRepository: Repository<ClassSchedule>, bookingsService: BookingsService);
    findAll(specialty?: string): Promise<import("./entities/instructor.entity").Instructor[]>;
    getMyProfile(req: {
        user: User;
    }): Promise<import("./entities/instructor.entity").Instructor>;
    getMyClasses(req: {
        user: User;
    }): Promise<Class[]>;
    getMyBookings(req: {
        user: User;
    }): Promise<import("../bookings/entities/booking.entity").Booking[]>;
    getMySchedules(req: {
        user: User;
    }, startDate: string, endDate: string): Promise<ClassSchedule[]>;
    findOne(id: string): Promise<{
        avatarUrl: string | null;
        id: string;
        userId: string;
        user: User;
        displayName: string;
        bio: string;
        photoUrl: string;
        specialties: string[];
        rating: number;
        totalRatings: number;
        isActive: boolean;
        instagramUrl: string;
        websiteUrl: string;
        classes: Class[];
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateInstructorDto, req: {
        user: User;
    }): Promise<import("./entities/instructor.entity").Instructor>;
    updateMyProfile(req: {
        user: User;
    }, dto: UpdateInstructorDto): Promise<import("./entities/instructor.entity").Instructor>;
    update(id: string, dto: UpdateInstructorDto): Promise<import("./entities/instructor.entity").Instructor>;
}
