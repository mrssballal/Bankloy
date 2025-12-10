import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { BanksService } from './banks.service';
import { CreateBankDto } from './dtos/createBankDto';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { Public } from 'src/auth/decorators/publicDecorator';

@Controller('superadmin/banks')
export class BanksController {
  constructor(private readonly banksService: BanksService) { }

  @Post()
  @HttpCode(200)
  @Roles("admin", "institute")
  async create(@Body() dto: CreateBankDto) {
    return this.banksService.create(dto);
  }

  @Get()
  // @Roles("admin","institute")
  async findAll() {
    return this.banksService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.banksService.findOne(id);
  }

  @Put(':id')
  @Roles("admin", "institute")
  async update(
    @Param('id') id: string,
    @Body() dto: CreateBankDto,
  ) {
    return this.banksService.update(id, dto);
  }

  @Delete(':id')
  @Roles("admin", "institute")
  async remove(@Param('id') id: string) {
    return this.banksService.remove(id);
  }

  @Public()
  // @Post('seed')
  async seedBanks() {
    const banks: CreateBankDto[] = [
      { bank_name: 'ACLEDA', type: 'general' },
      { bank_name: 'MayBank', type: 'general' },
      { bank_name: 'RHB Bank', type: 'general' },
      { bank_name: 'Vattanac Bank', type: 'general' },
      { bank_name: 'CAB Bank', type: 'general' },
      { bank_name: 'J Trust Royal Bank', type: 'general' },
      { bank_name: 'FTB Bank', type: 'general' },
      { bank_name: 'BIDC Bank', type: 'general' },
      { bank_name: 'CPB Bank', type: 'general' },
      { bank_name: 'ABA Bank', type: 'general' },
      { bank_name: 'Canadia Bank', type: 'general' },
      { bank_name: 'CIMB Bank', type: 'general' },
      { bank_name: 'Phillip Bank', type: 'general' },
      { bank_name: 'Chip Mong Bank', type: 'general' },
      { bank_name: 'Sathapana Bank', type: 'general' },
      { bank_name: 'Wing Bank', type: 'general' },
      { bank_name: 'Woori Bank', type: 'general' },
      { bank_name: 'Prince Bank', type: 'general' },
      { bank_name: 'KB Prasac Bank', type: 'general' },
      { bank_name: 'HH Bank', type: 'general' },
      { bank_name: 'AEON Specialized Bank (Cambodia) Plc.', type: 'mfi' },
      { bank_name: 'AMK Microfinance Institution Plc.', type: 'mfi' },
      { bank_name: 'AMRET Microfinance Institution', type: 'mfi' },
      { bank_name: 'LOLC (Cambodia) Plc.', type: 'mfi' },
      { bank_name: 'Mohanokor Microfinance Institution PLC.', type: 'mfi' },
      { bank_name: 'Bridge Specialized Bank Plc.', type: 'mfi' },
      { bank_name: "Active People's Microfinance Institution PLC.", type: 'mfi' },
      { bank_name: 'AMZ Microfinance', type: 'mfi' },
      { bank_name: 'BNKC MFI Plc', type: 'mfi' },
      { bank_name: 'Daun Penh Specialized Bank Plc.', type: 'mfi' },
      { bank_name: 'KB Prasac Bank', type: 'general' },
    ];

    const createdBanks = [];

    for (const bank of banks) {
      const created = await this.banksService.create(bank);
      createdBanks.push(created as never);
    }

    return {
      message: '✅ Banks seeded successfully',
      total: createdBanks.length,
      data: createdBanks,
    };
  }

}
