import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Query,
  Body,
  Param,
  ParseIntPipe,
  DefaultValuePipe,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { DebitCardService } from './debit-card.service';
import { CreateDebitCardDto } from './dto/createDebitCardDto';
import { UpdateDebitCardDto } from './dto/updateDebitCardDto';
import { Public } from 'src/auth/decorators/publicDecorator';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('debit-cards')
export class DebitCardController {
  constructor(private readonly debitCardService: DebitCardService) { }

  @Public()
  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('maxAnnualFees') maxAnnualFees: string,
    @Query('minDailyPurchaseWithdrawal') minDailyPurchaseWithdrawal: string,
    @Query("language") language: string = "ENG"
  ) {
    return this.debitCardService.findAll(page, limit, language, maxAnnualFees || '', minDailyPurchaseWithdrawal || '');
  }

  // @Public()
  @Get("upload")
  async upload() {
    return this.debitCardService.uploadDebitCards();
  }

  @Public()
  @Get("/admin")
  async findAllAdmin(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('bank_id') bank_id: string,
    @CurrentUser('bank_id') token_bank_id: string,
    @Query('search') search?: string,
    @Query("language") language: string = "ENG"
  ) {
    if (token_bank_id) {
      return this.debitCardService.findAllAdmin(page, limit, language, token_bank_id, search);

    }
    return this.debitCardService.findAllAdmin(page, limit, language, bank_id, search);
  }


  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string,@Query("language") language:string) {
    return this.debitCardService.findOne(id,language);
  }

  @Public()
  @Post()
  async create(@Body() createDebitCardDto: CreateDebitCardDto) {
    return this.debitCardService.create(createDebitCardDto);
  }

  @Public()
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDebitCardDto: UpdateDebitCardDto,
  ) {
    return this.debitCardService.update(id, updateDebitCardDto);
  }

  @Public()
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    return this.debitCardService.delete(id);
  }

}
