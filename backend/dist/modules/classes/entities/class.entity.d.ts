import { ClassSchedule } from './class-schedule.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { Instructor } from '../../instructors/entities/instructor.entity';
export declare enum ClassType {
    GROUP = "group",
    PRIVATE = "private",
    WORKSHOP = "workshop"
}
export declare class Class {
    id: string;
    instructorId: string;
    instructor: Instructor;
    title: string;
    description: string;
    type: ClassType;
    price: number;
    durationMinutes: number;
    maxParticipants: number;
    coverImageUrl: string;
    tags: string[];
    isActive: boolean;
    level: string;
    schedules: ClassSchedule[];
    bookings: Booking[];
    createdAt: Date;
    updatedAt: Date;
}
