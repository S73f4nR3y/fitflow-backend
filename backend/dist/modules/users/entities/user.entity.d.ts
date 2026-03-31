import { Booking } from '../../bookings/entities/booking.entity';
import { UserSubscription } from '../../subscriptions/entities/user-subscription.entity';
export declare enum UserRole {
    CLIENT = "client",
    INSTRUCTOR = "instructor",
    ADMIN = "admin"
}
export declare enum InstructorStatus {
    PENDING = "pending",
    APPROVED = "approved",
    SUSPENDED = "suspended"
}
export declare class User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: UserRole;
    instructorStatus?: InstructorStatus;
    stripeSubscriptionId: string;
    subscriptionEndDate: Date;
    phone: string;
    avatarUrl: string;
    isActive: boolean;
    stripeCustomerId: string;
    bookings: Booking[];
    subscriptions: UserSubscription[];
    createdAt: Date;
    updatedAt: Date;
}
