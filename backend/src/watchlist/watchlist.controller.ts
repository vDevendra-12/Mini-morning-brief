import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { AddToWatchlistDto } from './add-to-watchlist.dto';
import { WatchlistService } from './watchlist.service';

@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Get()
  findAll() {
    return this.watchlistService.findAll();
  }

  @Post()
  add(@Body() body: AddToWatchlistDto) {
    return this.watchlistService.add(body.symbol);
  }

  @Delete(':symbol')
  @HttpCode(204)
  remove(@Param('symbol') symbol: string) {
    return this.watchlistService.remove(symbol.toUpperCase());
  }
}
