import { Class } from '../../classes/entities/class.entity';
import { User } from '../../users/entities/user.entity';
export declare class Instructor {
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
}
