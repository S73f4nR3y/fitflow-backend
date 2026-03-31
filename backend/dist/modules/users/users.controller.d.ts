import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/user.dto';
import { User } from './entities/user.entity';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: {
        user: User;
    }): Promise<User>;
    updateProfile(req: {
        user: User;
    }, dto: UpdateProfileDto): Promise<User>;
    uploadAvatar(req: {
        user: User;
    }, file: Express.Multer.File): Promise<User>;
}
