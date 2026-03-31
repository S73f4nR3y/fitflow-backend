import { Controller, Get, Post, Put, Body, Param, UseGuards, Request, Query, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { User } from '../users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InstructorsService } from './instructors.service';
import { Class } from '../classes/entities/class.entity';
import { BookingsService } from '../bookings/bookings.service';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';
import { CreateInstructorDto, UpdateInstructorDto } from './dto/instructor.dto';

@ApiTags('Instructors')
@Controller('instructors')
export class InstructorsController {
  constructor(
    private readonly instructorsService: InstructorsService,
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(ClassSchedule)
    private readonly scheduleRepository: Repository<ClassSchedule>,
    private readonly bookingsService: BookingsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all instructors' })
  @ApiQuery({ name: 'specialty', required: false })
  async findAll(@Query('specialty') specialty?: string) {
    if (specialty) {
      return this.instructorsService.searchBySpecialty(specialty);
    }
    return this.instructorsService.findAll();
  }

  @Get('my-profile')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get my instructor profile' })
  async getMyProfile(@Request() req: { user: User }) {
    let instructor = await this.instructorsService.findByUserId(req.user.id);
    // If profile doesn't exist, create it automatically
    if (!instructor) {
      instructor = await this.instructorsService.create({
        userId: req.user.id,
        displayName: `${req.user.firstName} ${req.user.lastName}`.trim(),
      });
    }
    return instructor;
  }

  @Get('my-classes')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get instructor classes' })
  async getMyClasses(@Request() req: { user: User }) {
    console.log('User role:', req.user.role, 'type:', typeof req.user.role);
    
    if (String(req.user.role) === 'admin' || req.user.role === UserRole.ADMIN) {
      return this.classRepository.find({ order: { createdAt: 'DESC' } });
    }
    
    const instructor = await this.instructorsService.findByUserId(req.user.id);
    if (!instructor) {
      throw new NotFoundException('Instructor profile not found');
    }
    return this.classRepository.find({
      where: { instructorId: instructor.id },
      order: { createdAt: 'DESC' },
    });
  }

  @Get('my-bookings')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get instructor bookings' })
  async getMyBookings(@Request() req: { user: User }) {
    if (String(req.user.role) === 'admin' || req.user.role === UserRole.ADMIN) {
      return [];
    }
    const instructor = await this.instructorsService.findByUserId(req.user.id);
    if (!instructor) {
      throw new NotFoundException('Instructor profile not found');
    }
    return this.bookingsService.findByInstructorId(instructor.id);
  }

  @Get('my-schedules')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get instructor schedules with class details' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  async getMySchedules(
    @Request() req: { user: User },
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    // Auto-create instructor profile if not exists
    let instructor = await this.instructorsService.findByUserId(req.user.id);
    if (!instructor) {
      instructor = await this.instructorsService.create({
        userId: req.user.id,
        displayName: `${req.user.firstName} ${req.user.lastName}`.trim(),
      });
    }

    return this.scheduleRepository
      .createQueryBuilder('schedule')
      .innerJoinAndSelect('schedule.classEntity', 'class')
      .where('class.instructorId = :instructorId', { instructorId: instructor.id })
      .andWhere('schedule.date >= :startDate', { startDate })
      .andWhere('schedule.date <= :endDate', { endDate })
      .orderBy('schedule.date', 'ASC')
      .addOrderBy('schedule.startTime', 'ASC')
      .getMany();
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get instructor by ID' })
  async findOne(@Param('id') id: string) {
    const instructor = await this.instructorsService.findById(id);
    return {
      ...instructor,
      avatarUrl: instructor.user?.avatarUrl || null,
    };
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Create instructor profile' })
  async create(@Body() dto: CreateInstructorDto, @Request() req: { user: User }) {
    return this.instructorsService.create({
      ...dto,
      userId: req.user.id,
    });
  }

  @Put('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update my instructor profile' })
  async updateMyProfile(@Request() req: { user: User }, @Body() dto: UpdateInstructorDto) {
    // Find existing instructor or create one
    let instructor = await this.instructorsService.findByUserId(req.user.id);
    if (!instructor) {
      instructor = await this.instructorsService.create({
        userId: req.user.id,
        displayName: dto.displayName || `${req.user.firstName} ${req.user.lastName}`.trim(),
        bio: dto.bio,
        photoUrl: dto.photoUrl,
        specialties: dto.specialties,
      });
    } else {
      // Update existing instructor
      instructor = await this.instructorsService.update(instructor.id, dto);
    }
    return instructor;
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Update instructor profile by ID (admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateInstructorDto) {
    return this.instructorsService.update(id, dto);
  }
}