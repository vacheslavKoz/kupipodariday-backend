import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Wishlist } from './entities/wishlist.entity';
import { Wish } from '../wishes/entities/wish.entity';
import { plainToInstance } from 'class-transformer';
import { WishlistPublicDto } from './dto/wishlist-public.dto';

@Injectable()
export class WishlistsService {
  constructor(
    @InjectRepository(Wishlist)
    private readonly wishlistRepo: Repository<Wishlist>,
    @InjectRepository(Wish) private readonly wishRepo: Repository<Wish>,
  ) {}

  private toWishlistPublic(wishlist: Wishlist): WishlistPublicDto {
    return plainToInstance(WishlistPublicDto, wishlist, {
      excludeExtraneousValues: true,
    });
  }

  async create(id: number, dto: CreateWishlistDto): Promise<WishlistPublicDto> {
    const items = await this.wishRepo.findBy({ id: In(dto.itemsId) });
    if (items.length !== dto.itemsId.length) {
      throw new BadRequestException('Некоторые подарки не найдены');
    }
    const newWishlist = this.wishlistRepo.create({
      name: dto.name,
      image: dto.image,
      owner: { id: id },
      description: dto.description,
      items,
    });

    const saved = await this.wishlistRepo.save(newWishlist);
    return this.findOne(saved.id);
  }

  async findAll(): Promise<WishlistPublicDto[]> {
    const wishlists = await this.wishlistRepo.find({
      relations: { owner: true, items: true },
    });
    return wishlists.map((w) => this.toWishlistPublic(w));
  }

  async findOne(id: number): Promise<WishlistPublicDto> {
    const wishlist = await this.wishlistRepo.findOne({
      where: { id },
      relations: { owner: true, items: true },
    });
    if (!wishlist) throw new NotFoundException('Вишлист не найден');
    return this.toWishlistPublic(wishlist);
  }

  async update(
    ownerId: number,
    id: number,
    dto: UpdateWishlistDto,
  ): Promise<WishlistPublicDto> {
    const wishlist = await this.wishlistRepo.findOne({
      where: { id },
      relations: { owner: true },
    });
    if (!wishlist) throw new NotFoundException('Вишлист не найден');
    if (wishlist.owner.id !== ownerId) {
      throw new ForbiddenException('Нет прав доступа');
    }
    if (dto.itemsId) {
      const allWishes = await this.wishRepo.find({
        where: { id: In(dto.itemsId) },
      });
      if (allWishes.length !== dto.itemsId.length) {
        throw new BadRequestException('Некоторые подарки не найдены');
      }
      wishlist.items = allWishes;
    }
    if (dto.name !== undefined) wishlist.name = dto.name;
    if (dto.image !== undefined) wishlist.image = dto.image;
    if (dto.description !== undefined) wishlist.description = dto.description;
    const saved = await this.wishlistRepo.save(wishlist);
    return this.findOne(saved.id);
  }

  async remove(ownerId: number, id: number): Promise<WishlistPublicDto> {
    const wishlist = await this.wishlistRepo.findOne({
      where: { id },
      relations: { owner: true, items: true },
    });
    if (!wishlist) throw new NotFoundException('Вишлист не найден');
    if (wishlist.owner.id !== ownerId)
      throw new ForbiddenException('Нет прав доступа');
    const response = this.toWishlistPublic(wishlist);
    await this.wishlistRepo.remove(wishlist);
    return response;
  }
}
