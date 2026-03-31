import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/booking.dto';
import { User } from '../users/entities/user.entity';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    create(dto: CreateBookingDto, req: {
        user: User;
    }): Promise<import("./entities/booking.entity").Booking>;
    getMyBookings(req: {
        user: User;
    }): Promise<import("./entities/booking.entity").Booking[]>;
    findOne(id: string): Promise<import("./entities/booking.entity").Booking>;
    cancel(id: string, req: {
        user: User;
    }, reason?: string): Promise<import("./entities/booking.entity").Booking>;
    getBySchedule(scheduleId: string): Promise<import("./entities/booking.entity").Booking[]>;
}
