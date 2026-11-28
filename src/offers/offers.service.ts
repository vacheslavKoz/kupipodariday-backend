import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateOfferDto } from './dto/create-offer.dto';
import { Offer } from './entities/offer.entity';
import { Wish } from '../wishes/entities/wish.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class OffersService {
  constructor(
    @InjectRepository(Offer) private readonly offerRepo: Repository<Offer>,
    @InjectRepository(Wish) private readonly wishRepo: Repository<Wish>,
  ) {}

  async create(userId: number, dto: CreateOfferDto) {
    const wish = await this.wishRepo.findOne({
      where: { id: dto.itemId },
      relations: { owner: true },
    });
    if (!wish) {
      throw new NotFoundException('Подарок не найден');
    }
    if (wish.owner.id === userId) {
      throw new BadRequestException('Нельзя скинуться на свой подарок');
    }
    if (wish.raised + dto.amount > wish.price) {
      throw new BadRequestException('превышение суммы');
    }
    wish.raised = wish.raised + dto.amount;
    await this.wishRepo.save(wish);
    const newOffer = this.offerRepo.create({
      item: { id: dto.itemId },
      amount: dto.amount,
      hidden: dto.hidden ?? false,
      user: { id: userId },
    });
    await this.offerRepo.save(newOffer);
    return {};
  }

  async findAll() {
    return this.offerRepo.find({ relations: { user: true, item: true } });
  }

  async findOne(id: number) {
    const offer = await this.offerRepo.findOne({
      where: { id },
      relations: { user: true, item: true },
    });
    if (!offer) {
      throw new NotFoundException('Заявка не найдена');
    }
    return offer;
  }
}
