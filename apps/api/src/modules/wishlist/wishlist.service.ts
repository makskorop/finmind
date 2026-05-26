import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WishlistStatus } from '@finmind/shared-types';
import { Repository } from 'typeorm';
import { HourlyRateNotSetError } from '../../common/errors/hourly-rate-not-set.error';
import { toWishlistItem } from '../../common/mappers/entity.mapper';
import {
  divideToDecimalString,
  parseDecimal,
  toDecimalString,
} from '../../common/utils/decimal.util';
import { WishlistItem } from '../../entities/wishlist-item.entity';
import { UsersService } from '../users/users.service';
import { CreateWishlistItemDto } from './dto/create-wishlist-item.dto';
import { UpdateWishlistItemDto } from './dto/update-wishlist-item.dto';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(WishlistItem)
    private readonly wishlistRepository: Repository<WishlistItem>,
    private readonly usersService: UsersService,
  ) {}

  async findAll(userId: string) {
    const items = await this.wishlistRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    const refreshed = await Promise.all(
      items.map((item) => this.persistStatusIfNeeded(item)),
    );
    return refreshed.map(toWishlistItem);
  }

  async create(userId: string, dto: CreateWishlistItemDto) {
    const user = await this.usersService.findById(userId);
    const hourlyRate = parseDecimal(user.hourlyRate);
    if (hourlyRate <= 0) {
      throw new HourlyRateNotSetError();
    }

    const hoursRequired = divideToDecimalString(dto.price, hourlyRate);
    if (!hoursRequired) {
      throw new HourlyRateNotSetError();
    }

    const createdAt = new Date();
    const coolingOffExpiresAt = new Date(
      createdAt.getTime() + dto.coolingOffHours * 60 * 60 * 1000,
    );

    const item = this.wishlistRepository.create({
      userId,
      title: dto.title,
      price: toDecimalString(dto.price),
      hoursRequired,
      coolingOffHours: dto.coolingOffHours,
      status: WishlistStatus.ACTIVE_COOLING,
      createdAt,
      coolingOffExpiresAt,
    });

    const saved = await this.wishlistRepository.save(item);
    return toWishlistItem(saved);
  }

  async update(userId: string, id: string, dto: UpdateWishlistItemDto) {
    const item = await this.findOwned(userId, id);
    const user = await this.usersService.findById(userId);
    const hourlyRate = parseDecimal(user.hourlyRate);
    if (hourlyRate <= 0) {
      throw new HourlyRateNotSetError();
    }

    if (dto.title != null) item.title = dto.title;
    if (dto.price != null) {
      item.price = toDecimalString(dto.price);
      const hoursRequired = divideToDecimalString(dto.price, hourlyRate);
      if (!hoursRequired) {
        throw new HourlyRateNotSetError();
      }
      item.hoursRequired = hoursRequired;
    }

    const saved = await this.wishlistRepository.save(item);
    return toWishlistItem(this.refreshStatus(saved));
  }

  async remove(userId: string, id: string) {
    const item = await this.findOwned(userId, id);
    await this.wishlistRepository.remove(item);
  }

  refreshStatus(item: WishlistItem): WishlistItem {
    if (
      item.status === WishlistStatus.ACTIVE_COOLING &&
      new Date() >= item.coolingOffExpiresAt
    ) {
      item.status = WishlistStatus.ACTIVE_AVAILABLE;
    }
    return item;
  }

  private async persistStatusIfNeeded(item: WishlistItem): Promise<WishlistItem> {
    const previousStatus = item.status;
    this.refreshStatus(item);
    if (item.status !== previousStatus) {
      return this.wishlistRepository.save(item);
    }
    return item;
  }

  private async findOwned(userId: string, id: string) {
    const item = await this.wishlistRepository.findOne({
      where: { id, userId },
    });
    if (!item) {
      throw new NotFoundException('Wishlist item not found');
    }
    return this.refreshStatus(item);
  }
}
