import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { InstructorsService } from '../instructors/instructors.service';
export declare class AuthService {
    private readonly usersService;
    private readonly instructorsService;
    private readonly jwtService;
    private readonly configService;
    constructor(usersService: UsersService, instructorsService: InstructorsService, jwtService: JwtService, configService: ConfigService);
    register(registerDto: RegisterDto): Promise<AuthResponseDto>;
    login(loginDto: LoginDto): Promise<AuthResponseDto>;
    validateUser(userId: string): Promise<User>;
    private generateAuthResponse;
}
