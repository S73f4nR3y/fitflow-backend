import { User } from '../../users/entities/user.entity';
import { ClassSchedule } from '../../classes/entities/class-schedule.entity';
export declare enum BookingStatus {
    PENDING = "pending",
    CONFIRMED = "confirmed",
    CANCELLED = "cancelled",
    COMPLETED = "completed"
}
export declare class Booking {
    id: string;
    userId: string;
    user: User;
    scheduleId: string;
    schedule: ClassSchedule;
    status: BookingStatus;
    amount: number;
    paymentId: string;
    stripePaymentIntentId: string;
    wasUsed: boolean;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
}
