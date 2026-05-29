import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UserId } from '../../common/decorators/user-id.decorator';
import { CreateWishlistItemDto } from './dto/create-wishlist-item.dto';
import { UpdateWishlistItemDto } from './dto/update-wishlist-item.dto';
import { UpdateWishlistStatusDto } from './dto/update-wishlist-status.dto';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  findAll(@UserId() userId: string) {
    return this.wishlistService.findAll(userId);
  }

  @Post()
  create(@UserId() userId: string, @Body() dto: CreateWishlistItemDto) {
    return this.wishlistService.create(userId, dto);
  }

  @Patch(':id')
  update(
    @UserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWishlistItemDto,
  ) {
    return this.wishlistService.update(userId, id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @UserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWishlistStatusDto,
  ) {
    return this.wishlistService.updateStatus(userId, id, dto);
  }

  @Delete(':id')
  remove(@UserId() userId: string, @Param('id') id: string) {
    return this.wishlistService.remove(userId, id);
  }
}
