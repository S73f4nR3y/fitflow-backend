import { User } from '../users/entities/user.entity';
import { ClassesService } from './classes.service';
import { InstructorsService } from '../instructors/instructors.service';
import { CreateClassDto, CreateScheduleDto } from './dto/class.dto';
export declare class ClassesController {
    private readonly classesService;
    private readonly instructorsService;
    constructor(classesService: ClassesService, instructorsService: InstructorsService);
    findAllPublic(instructorId?: string, type?: string, search?: string): Promise<import("./entities/class.entity").Class[]>;
    findAll(instructorId?: string, type?: string, search?: string): Promise<import("./entities/class.entity").Class[]>;
    getUpcomingSchedulesPublic(startDate: string, endDate: string): Promise<import("./entities/class-schedule.entity").ClassSchedule[]>;
    getUpcomingSchedules(startDate: string, endDate: string): Promise<import("./entities/class-schedule.entity").ClassSchedule[]>;
    findOne(id: string): Promise<import("./entities/class.entity").Class>;
    update(id: string, dto: CreateClassDto): Promise<import("./entities/class.entity").Class>;
    getSchedules(id: string, startDate?: string, endDate?: string): Promise<import("./entities/class-schedule.entity").ClassSchedule[]>;
    create(dto: CreateClassDto, req: {
        user: User;
    }): Promise<import("./entities/class.entity").Class>;
    createSchedule(id: string, dto: CreateScheduleDto): Promise<import("./entities/class-schedule.entity").ClassSchedule>;
    delete(id: string): Promise<void>;
}
