// import { Controller, Get, Post, Query, Body, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
// import { CreditCardService } from './credit-card.service';
// import { CreditCard } from './entity/creditCard.entity';
// import { Public } from 'src/auth/decorators/publicDecorator';

// @Controller('credit-cards')
// export class CreditCardController {
//   constructor(private readonly creditCardService: CreditCardService) {}

//   @Public()
//   @Get()
//   async findAll(
//     @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
//     @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
//     @Query('maxAnnualFees') maxAnnualFees: string,
//     @Query('minCreditLimit') minCreditLimit: string,
//     @Query('minDailyPurchaseWithdrawal') minDailyPurchaseWithdrawal: string,
//   ) {
//     return this.creditCardService.findAll(page, limit, maxAnnualFees || '', minCreditLimit || '', minDailyPurchaseWithdrawal || '');
//   }

//   @Post()
//   async create(@Body() createCreditCardDto: Partial<CreditCard>) {
//     return this.creditCardService.create(createCreditCardDto);
//   }

//   // @Public()
//   @Get('upload')
//   async uploadFromExcel() {
//     return this.creditCardService.uploadCreditCardsFromExcel();
//   }
// }

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Query,
  Body,
  Param,
  ParseIntPipe,
  DefaultValuePipe,
  Patch
} from '@nestjs/common';
import { CreditCardService } from './credit-card.service';
import { CreditCard } from './entity/creditCard.entity';
import { Public } from 'src/auth/decorators/publicDecorator';
import { CreateCreditCardDto } from './dtos/createCreditCardDto';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('credit-cards')
export class CreditCardController {
  constructor(private readonly creditCardService: CreditCardService) { }

  @Public()
  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('maxAnnualFees') maxAnnualFees: string,
    @Query('minCreditLimit') minCreditLimit: string,
    @Query('minDailyPurchaseWithdrawal') minDailyPurchaseWithdrawal: string,
    @Query('bank_id') bank_id: string,
    @Query('search') search: string,
    @Query("language") language: string = "ENG"
  ) {
    return this.creditCardService.findAll(
      page,
      limit,
      language,
      maxAnnualFees || '',
      minCreditLimit || '',
      minDailyPurchaseWithdrawal || '',
      bank_id,
      search
    );
  }

  @Get("/admin")
  async findAllForAdmin(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('maxAnnualFees') maxAnnualFees: string,
    @Query('minCreditLimit') minCreditLimit: string,
    @Query('minDailyPurchaseWithdrawal') minDailyPurchaseWithdrawal: string,
    @Query('bank_id') bank_id: string,
    @Query('search') search: string,
    @CurrentUser('bank_id') token_bank_id:string,
    @Query("language") language: string = "ENG"
  ) {
    if(token_bank_id)
    {
        return this.creditCardService.findAll(
      page,
      limit,
      language,
      maxAnnualFees || '',
      minCreditLimit || '',
      minDailyPurchaseWithdrawal || '',
      token_bank_id,
      search,
    );
    }
    return this.creditCardService.findAll(
      page,
      limit,
      language,
      maxAnnualFees || '',
      minCreditLimit || '',
      minDailyPurchaseWithdrawal || '',
      bank_id,
      search,
    );
  }


  // @Public()
  @Get('upload')
  async uploadFromExcel() {
    return this.creditCardService.uploadCreditCardsFromExcel();
  }

  // @Get()
  // async findAll(
  //   @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  //   @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  //   @Query('maxAnnualFees') maxAnnualFees: string,
  //   @Query('minCreditLimit') minCreditLimit: string,
  //   @Query('minDailyPurchaseWithdrawal') minDailyPurchaseWithdrawal: string,
  //   @Query('bank_id') bank_id :string 
  // ) {
  //   return this.creditCardService.findAll(page, limit, maxAnnualFees || '', minCreditLimit || '', minDailyPurchaseWithdrawal || '',bank_id);
  // }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string ,@Query("language") langauge:string) {
    return this.creditCardService.findOne(id,langauge);
  }

  @Post()
  async create(@Body() createCreditCardDto: CreateCreditCardDto) {
    return this.creditCardService.create(createCreditCardDto);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCreditCardDto: Partial<CreateCreditCardDto>
  ) {
    return this.creditCardService.update(id, updateCreditCardDto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.creditCardService.delete(id);
  }

}
