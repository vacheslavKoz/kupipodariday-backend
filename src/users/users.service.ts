import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, Like, QueryFailedError } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { FindUsersDto } from './dto/find-users.dto';
import { plainToInstance } from 'class-transformer';
import { UserPublicProfileDto } from './dto/user-public-profile.dto';
import { UserProfileWithContactsDto } from './dto/user-public-profile.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  async findByUsernameInternal(username: string): Promise<User> {
    return this.repo.findOne({ where: { username } });
  }

  private toPublicProfile(user: User): UserPublicProfileDto {
    return plainToInstance(UserPublicProfileDto, user, {
      excludeExtraneousValues: true,
    });
  }

  private toProfileWithContacts(user: User): UserProfileWithContactsDto {
    return plainToInstance(UserProfileWithContactsDto, user, {
      excludeExtraneousValues: true,
    });
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({ ...dto, password: hashedPassword });
    return this.repo.save(user);
  }

  async findOne(
    query: FindOptionsWhere<User>,
    relations: string[] = [],
  ): Promise<User> {
    const user = await this.repo.findOne({ where: query, relations });
    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  async findByUsername(username: string): Promise<UserPublicProfileDto> {
    const user = await this.findOne({ username });
    return this.toPublicProfile(user);
  }

  async findMany(dto: FindUsersDto): Promise<UserProfileWithContactsDto[]> {
    const where: FindOptionsWhere<User>[] = [
      { username: Like(`%${dto.query}%`) },
      { email: Like(`%${dto.query}%`) },
    ];
    const users = await this.repo.find({ where });
    return users.map((u) => this.toProfileWithContacts(u));
  }

  async updateOne(
    query: FindOptionsWhere<User>,
    dto: UpdateUserDto,
  ): Promise<User> {
    try {
      const userDb = await this.findOne(query);
      const updates = { ...dto };
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }
      Object.assign(userDb, updates);
      const saved = await this.repo.save(userDb);
      return saved;
    } catch (err) {
      if (
        err instanceof QueryFailedError &&
        err.driverError?.code === '23505'
      ) {
        const detail: string = (err as any).driverError.detail ?? '';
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

  async findOrCreateYandexUser(profile: any): Promise<User> {
    const byYandexId = await this.repo.findOne({
      where: { yandexId: profile.id },
    });
    if (byYandexId) return byYandexId;

    const byEmail = await this.repo.findOne({
      where: { email: profile.default_email },
    });
    if (byEmail) {
      byEmail.yandexId = profile.id;
      return this.repo.save(byEmail);
    }

    const newUser = this.repo.create({
      yandexId: profile.id,
      email: profile.default_email,
      username: profile.login,
      about: 'Пока ничего не рассказал о себе',
      avatar: profile.avatar_url_98 ?? 'https://i.pravatar.cc/300',
      password: null,
    });
    return this.repo.save(newUser);
  }
}
