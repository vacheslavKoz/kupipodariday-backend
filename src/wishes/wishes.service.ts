import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateWishDto } from './dto/create-wish.dto';
import { UpdateWishDto } from './dto/update-wish.dto';
import { Wish } from './entities/wish.entity';
import { plainToInstance } from 'class-transformer';
import { WishPublicDto } from './dto/wish-public.dto';

@Injectable()
export class WishesService {
  constructor(
    @InjectRepository(Wish) private readonly repo: Repository<Wish>,
  ) {}

 private toWishPublic(wish: Wish): WishPublicDto {
  const publicWish = plainToInstance(WishPublicDto, wish, {
    excludeExtraneousValues: true,
  });

  publicWish.offers.forEach((offer) => {
    if (offer.hidden) {
      offer.user = undefined;
    }
  });

  return publicWish;
}

  async findWishesByUsername(username: string): Promise<WishPublicDto[]> {
    const wishes = await this.repo.find({
      where: { owner: { username } },
      order: { createdAt: 'DESC' },
      relations: { owner: true, offers: { user: true } },
    });
    return wishes.map((w) => this.toWishPublic(w));
  }

  async findWishesByUserId(userId: number): Promise<WishPublicDto[]> {
    const wishes = await this.repo.find({
      where: { owner: { id: userId } },
      order: { createdAt: 'DESC' },
      relations: { owner: true, offers: { user: true } },
    });
    return wishes.map((w) => this.toWishPublic(w));
  }

  async create(ownerId: number, dto: CreateWishDto): Promise<object> {
    const wish = this.repo.create({
      ...dto,
      owner: { id: ownerId },
    });
    await this.repo.save(wish);
    return {};
  }

  async findTop(): Promise<WishPublicDto[]> {
    const wishes = await this.repo.find({
      order: { copied: 'DESC' },
      take: 20,
      relations: {
        owner: true,
        offers: {
          user: true,
        },
      },
    });
    return wishes.map((w) => this.toWishPublic(w));
  }

  async findLast(): Promise<WishPublicDto[]> {
    const wishes = await this.repo.find({
      order: { createdAt: 'DESC' },
      take: 40,
      relations: {
        owner: true,
        offers: {
          user: true,
        },
      },
    });
    return wishes.map((w) => this.toWishPublic(w));
  }

  async copy(ownerId: number, id: number): Promise<object> {
    const wish = await this.loadOne(id);
    const newWish = this.repo.create({
      name: wish.name,
      link: wish.link,
      image: wish.image,
      price: wish.price,
      description: wish.description,
      owner: { id: ownerId },
    });
    wish.copied += 1;
    await this.repo.save(wish);
    await this.repo.save(newWish);
    return {};
  }

  private async loadOne(id: number): Promise<Wish> {
    const wish = await this.repo.findOne({
      where: { id },
      relations: { owner: true, offers: { user: true } },
    });
    if (!wish) throw new NotFoundException('Подарок не найден');
    return wish;
  }

  async findOne(id: number): Promise<WishPublicDto> {
    const wish = await this.loadOne(id);
    return this.toWishPublic(wish);
  }

  async update(
    owner: number,
    id: number,
    dto: UpdateWishDto,
  ): Promise<WishPublicDto> {
    const wish = await this.repo.findOne({
      where: { id },
      relations: { owner: true, offers: { user: true } },
    });
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    if (wish.owner.id !== owner) {
      throw new ForbiddenException('нет прав доступа');
    }
    if (dto.price !== undefined && wish.offers.length > 0) {
      throw new ForbiddenException(
        'Нельзя менять стоимость, если уже есть желающие скинуться',
      );
    }
    Object.assign(wish, dto);
    const saved = await this.repo.save(wish);
    return this.toWishPublic(saved);
  }

  async remove(ownerId: number, id: number): Promise<WishPublicDto> {
    const wish = await this.repo.findOne({
      where: { id },
      relations: { owner: true, offers: { user: true } },
    });
    if (!wish) throw new NotFoundException('Подарок не найден');
    if (wish.owner.id !== ownerId)
      throw new ForbiddenException('Нет прав доступа');
    await this.repo.remove(wish);
    return this.toWishPublic(wish);
  }
}
