import { Class } from './class.entity';
import { Booking } from '../../bookings/entities/booking.entity';
export declare class ClassSchedule {
    id: string;
    classId: string;
    classEntity: Class;
    bookings: Booking[];
    date: Date;
    startTime: string;
    endTime: string;
    currentParticipants: number;
    location: string;
    notes: string;
    createdAt: Date;
}
