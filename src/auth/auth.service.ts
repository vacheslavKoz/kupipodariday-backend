import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { QueryFailedError } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string) {
    const user = await this.usersService.findByUsernameInternal(username);
    if (!user) return null;
    if (!user.password) return null;
    const isAuth = await bcrypt.compare(password, user.password);
    if (!isAuth) return null;
    const { password: _password, ...result } = user;
    return result;
  }

  async login(user: User) {
    const payload = { username: user.username, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async signup(dto: CreateUserDto): Promise<User> {
    try {
      return await this.usersService.createUser(dto);
    } catch (err) {
      if (
        err instanceof QueryFailedError &&
        err.driverError?.code === '23505'
      ) {
        const detail: string = err.driverError.detail ?? '';

        if (detail.includes('email')) {
          throw new ConflictException(
            'Пользователь с таким email уже зарегистрирован',
          );
        }
        if (detail.includes('username')) {
          throw new ConflictException(
            'Пользователь с таким username уже зарегистрирован',
          );
        }
        throw new ConflictException('Конфликт уникальности');
      }
      throw err;
    }
  }
}
