import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, InstructorStatus } from '../users/entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getPendingInstructors(): Promise<User[]> {
    return this.userRepository.find({
      where: {
        role: UserRole.INSTRUCTOR,
        instructorStatus: InstructorStatus.PENDING,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async approveInstructor(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.role !== UserRole.INSTRUCTOR) {
      throw new BadRequestException('User is not an instructor');
    }
    user.instructorStatus = InstructorStatus.APPROVED;
    return this.userRepository.save(user);
  }

  async suspendInstructor(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.instructorStatus = InstructorStatus.SUSPENDED;
    return this.userRepository.save(user);
  }

  async createInstructor(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<User> {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = new User();
    user.email = data.email;
    user.password = hashedPassword;
    user.firstName = data.firstName;
    user.lastName = data.lastName;
    user.role = UserRole.INSTRUCTOR;
    user.instructorStatus = InstructorStatus.APPROVED;
    return this.userRepository.save(user);
  }

  async createUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
  }): Promise<User> {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = new User();
    user.email = data.email;
    user.password = hashedPassword;
    user.firstName = data.firstName;
    user.lastName = data.lastName;
    user.role = data.role as UserRole;
    if (data.role === UserRole.INSTRUCTOR) {
      user.instructorStatus = InstructorStatus.APPROVED;
    }
    return this.userRepository.save(user);
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getStats() {
    const totalUsers = await this.userRepository.count();
    const totalInstructors = await this.userRepository.count({
      where: { role: UserRole.INSTRUCTOR },
    });
    const totalClients = await this.userRepository.count({
      where: { role: UserRole.CLIENT },
    });
    const pendingInstructors = await this.userRepository.count({
      where: {
        role: UserRole.INSTRUCTOR,
        instructorStatus: InstructorStatus.PENDING,
      },
    });

    return {
      totalUsers,
      totalInstructors,
      totalClients,
      pendingInstructors,
    };
  }
}