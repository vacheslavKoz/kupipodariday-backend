import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FindUsersDto } from './dto/find-users.dto';
import { UsersService } from './users.service';
import { WishesService } from '../wishes/wishes.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly wishesService: WishesService,
  ) {}

  @Get('/me')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: any) {
    return this.usersService.findOne({ id: req.user.id });
  }

  @Patch('/me')
  @UseGuards(JwtAuthGuard)
  update(@Req() req: any, @Body() dto: UpdateUserDto) {
    return this.usersService.updateOne({ id: req.user.id }, dto);
  }

  @Get('/me/wishes')
  @UseGuards(JwtAuthGuard)
  findMyWishes(@Req() req: any) {
    return this.wishesService.findWishesByUserId(req.user.id);
  }

  @Get('/:username')
  @UseGuards(JwtAuthGuard)
  findByUsername(@Param('username') username: string) {
    return this.usersService.findByUsername(username);
  }

  @Get('/:username/wishes')
  @UseGuards(JwtAuthGuard)
  findWishesByUsername(@Param('username') username: string) {
    return this.wishesService.findWishesByUsername(username);
  }

  @Post('/find')
  @UseGuards(JwtAuthGuard)
  findUsers(@Body() dto: FindUsersDto) {
    return this.usersService.findMany(dto);
  }
}
