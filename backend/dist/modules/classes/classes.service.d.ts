import { Repository } from 'typeorm';
import { Class, ClassType } from './entities/class.entity';
import { ClassSchedule } from './entities/class-schedule.entity';
export declare class ClassesService {
    private readonly classRepository;
    private readonly scheduleRepository;
    constructor(classRepository: Repository<Class>, scheduleRepository: Repository<ClassSchedule>);
    create(data: Partial<Class>): Promise<Class>;
    findAll(filters?: {
        instructorId?: string;
        type?: ClassType;
        activeOnly?: boolean;
        search?: string;
    }): Promise<Class[]>;
    findById(id: string): Promise<Class>;
    update(id: string, data: Partial<Class>): Promise<Class>;
    createSchedule(scheduleData: Partial<ClassSchedule>): Promise<ClassSchedule>;
    findSchedulesByClassId(classId: string, startDate?: string, endDate?: string): Promise<ClassSchedule[]>;
    findUpcomingSchedules(startDate: string, endDate: string): Promise<ClassSchedule[]>;
    updateSchedule(id: string, data: Partial<ClassSchedule>): Promise<ClassSchedule>;
    incrementParticipants(scheduleId: string): Promise<void>;
    decrementParticipants(scheduleId: string): Promise<void>;
    delete(id: string): Promise<void>;
}
