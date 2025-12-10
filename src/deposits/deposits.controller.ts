import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { CreateDepositRateDto } from './dto/createDepositRateDto';
import { UpdateDepositRateDto } from './dto/updateDepositRateDto';
import { DepositsService } from './deposits.service';
import { Public } from 'src/auth/decorators/publicDecorator';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('deposits')
export class DepositsController {

  constructor(private readonly service: DepositsService) { }

  @Public()
  @Get('upload')
  upload() {
    return this.service.uploadDepositeData();
  }

  @Post()
  @HttpCode(200)
  create(@Body() dto: CreateDepositRateDto) {
    return this.service.create(dto);
  }

  // @Get()
  // findAll(@Query("bank_id") bank_id: number) {
  //   return this.service.findAll(bank_id);
  // }

  @Public()
  @Get()
  findAllDepositRates(
    @Query("amount") amount: string,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder,
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('deposite_type') deposite_type: string,
    @Query('currency_type') currency_type: string,
    @Query("language") language: string = "ENG"
  ) {
    return this.service.findAllDepositRates(
      sortBy,
      sortOrder,
      page,
      limit,
      language,
      deposite_type,
      currency_type,
      amount
    );
  }

  @Get("admin")
  findAllDepositRatesForAdmin(
    @Query("amount") amount: string,
    // @Query('sortBy') sortBy: string,
    // @Query('sortOrder') sortOrder,
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('deposite_type') deposite_type: string,
    @Query('currency_type') currency_type: string,
    @Query('bank_id') bankId: string,
    @CurrentUser("bank_id") bank_id:string,
    @Query("language") language: string = "ENG"
  ) {
    if(bank_id)
    {
      return this.service.findAllDepositRatesForAdmin(
      page,
      limit,
      language,
      deposite_type,
      currency_type,
      amount,
      bank_id
    );
    }
    return this.service.findAllDepositRatesForAdmin(
      page,
      limit,
      language,
      deposite_type,
      currency_type,
      amount,
      bankId
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string,@Query("language") language:string) {
    return this.service.findOne(id,language);
  }


  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDepositRateDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
