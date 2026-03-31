import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { User } from '../users/entities/user.entity';
import { ClassesService } from './classes.service';
import { InstructorsService } from '../instructors/instructors.service';
import { CreateClassDto, CreateScheduleDto } from './dto/class.dto';

@ApiTags('Classes')
@Controller('classes')
export class ClassesController {
  constructor(
    private readonly classesService: ClassesService,
    private readonly instructorsService: InstructorsService,
  ) {}

  @Get('public')
  @ApiOperation({ summary: 'Get all classes (public)' })
  async findAllPublic(
    @Query('instructorId') instructorId?: string,
    @Query('type') type?: string,
    @Query('search') search?: string,
  ) {
    return this.classesService.findAll({
      instructorId,
      type: type as any,
      search,
      activeOnly: true,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all classes' })
  @ApiQuery({ name: 'instructorId', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'search', required: false })
  async findAll(
    @Query('instructorId') instructorId?: string,
    @Query('type') type?: string,
    @Query('search') search?: string,
  ) {
    return this.classesService.findAll({
      instructorId,
      type: type as any,
      search,
    });
  }

  @Get('public/upcoming')
  @ApiOperation({ summary: 'Get upcoming schedules (public)' })
  async getUpcomingSchedulesPublic(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.classesService.findUpcomingSchedules(startDate, endDate);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming class schedules' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  async getUpcomingSchedules(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.classesService.findUpcomingSchedules(startDate, endDate);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get class by ID' })
  async findOne(@Param('id') id: string) {
    return this.classesService.findById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Update a class' })
  async update(@Param('id') id: string, @Body() dto: CreateClassDto) {
    return this.classesService.update(id, dto);
  }

  @Get(':id/schedules')
  @ApiOperation({ summary: 'Get class schedules' })
  async getSchedules(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.classesService.findSchedulesByClassId(id, startDate, endDate);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Create a new class' })
  async create(@Body() dto: CreateClassDto, @Request() req: { user: User }) {
    // Get instructor profile - create if not exists
    let instructor = await this.instructorsService.findByUserId(req.user.id);
    if (!instructor) {
      instructor = await this.instructorsService.create({
        userId: req.user.id,
        displayName: `${req.user.firstName} ${req.user.lastName}`.trim(),
      });
    }

    // Create class with instructorId linked
    return this.classesService.create({
      ...dto,
      instructorId: instructor.id,
    });
  }

  @Post(':id/schedules')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Create a schedule for a class' })
  async createSchedule(@Param('id') id: string, @Body() dto: CreateScheduleDto) {
    return this.classesService.createSchedule({
      classId: id,
      date: new Date(dto.date),
      startTime: dto.startTime,
      endTime: dto.endTime,
      location: dto.location,
      notes: dto.notes,
    });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  @ApiOperation({ summary: 'Delete a class' })
  async delete(@Param('id') id: string) {
    return this.classesService.delete(id);
  }
}