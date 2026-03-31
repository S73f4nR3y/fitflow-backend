import { Repository } from 'typeorm';
import { Instructor } from './entities/instructor.entity';
export declare class InstructorsService {
    private readonly instructorRepository;
    constructor(instructorRepository: Repository<Instructor>);
    create(data: Partial<Instructor>): Promise<Instructor>;
    findAll(activeOnly?: boolean): Promise<Instructor[]>;
    findById(id: string): Promise<Instructor>;
    findByUserId(userId: string): Promise<Instructor | null>;
    update(id: string, data: Partial<Instructor>): Promise<Instructor>;
    updateRating(id: string, rating: number): Promise<void>;
    searchBySpecialty(specialty: string): Promise<Instructor[]>;
    getInstructorBookings(instructorId: string): Promise<any[]>;
}
