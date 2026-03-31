import { ClassType } from '../entities/class.entity';
export declare class CreateClassDto {
    title: string;
    description?: string;
    type?: ClassType;
    price: number;
    durationMinutes?: number;
    maxParticipants?: number;
    coverImageUrl?: string;
    tags?: string[];
    level?: string;
    instructorId?: string;
}
export declare class UpdateClassDto {
    title?: string;
    description?: string;
    price?: number;
    durationMinutes?: number;
    maxParticipants?: number;
    coverImageUrl?: string;
    tags?: string[];
    level?: string;
    isActive?: boolean;
}
export declare class CreateScheduleDto {
    date: string;
    startTime: string;
    endTime: string;
    location?: string;
    notes?: string;
}
