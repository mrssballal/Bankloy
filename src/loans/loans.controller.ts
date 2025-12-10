import { Body, Controller, DefaultValuePipe, Delete, Get, HttpCode, HttpStatus, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Put, Query, ValidationPipe } from '@nestjs/common';
import { UpdateAutoLoanDto } from './dto/updateLoanDto';
import { LoansService } from './loans.service';
import { CreateLoanDto } from './dto/createLoanDto';
import { CreateLoanTypeDto } from './dto/createLoanTypeDto';
import { LoantypeService } from './loantype/loantype.service';
import { Public } from 'src/auth/decorators/publicDecorator';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { CurrentUser } from 'src/auth/decorators/currentUser';

@Controller('loans')
export class LoansController {

  constructor(private readonly service: LoansService,
    private readonly loantypeService: LoantypeService
  ) { }

  @Public()
  @Get("/upload")
  upload() {
    return this.service.uploadLoanData()
  }

  @Post('types')
  @HttpCode(200)
  createLoanType(@Body() createLoanTypeDto: CreateLoanTypeDto) {
    return this.loantypeService.create(createLoanTypeDto);
  }
  @Public()
  @Get('types/upload')
  @HttpCode(200)
  uploadLoanTypes() {
    return  this.loantypeService.uploadTypes();
  }

  @Public()
  @Get('types')
  findAllLoanType() {
    return this.loantypeService.findAll();
  }

  @Get('types/:id')
  findOneLoanType(@Param('id') id: string) {
    return this.loantypeService.findOne(id);
  }

  @Put('types/:id')
  updateLoanType(
    @Param('id') id: string,
    @Body() updateLoanTypeDto: CreateLoanTypeDto,
  ) {
    return this.loantypeService.update(id, updateLoanTypeDto);
  }

  @Delete('types/:id')
  removeLoanType(@Param('id') id: string) {
    return this.loantypeService.remove(id);
  }

  @Roles("admin", "institute")
  @Post()
  create(@Body() dto: CreateLoanDto) {
    console.log(dto)
    return this.service.create(dto);
  }
  @Public()
  @Get()
  findAll(@Query() params: any, @Query("isMotorLoan", ParseBoolPipe) isMotorLoan: boolean, @Query("language") language: string = "ENG") {
    return this.service.findAll(params?.loanTypeId, parseInt(params?.amount), parseInt(params?.tenure), params?.currency, params?.carType, parseInt(params?.page), parseInt(params?.limit), isMotorLoan, language);
  }

  @Roles("admin", "institute", "agent")
  @Get("admin")
  findAllForAdmin(
    @CurrentUser("bank_id") token_bank_id: string,
    @Query("sub_product") sub_product?: string,
    @Query("loanTypeId") loanTypeId?: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    @Query("bank_id") bank_id?: string,
    @Query("language") language: string = "ENG"
  ) {
    const bankIds = [];
    if (token_bank_id) {
      return this.service.findAllForAdmin(language, loanTypeId, sub_product, token_bank_id, page, limit);
    }
    else {
      // bankIds.push(bank_id as never);
      return this.service.findAllForAdmin(language, loanTypeId, sub_product, bank_id, page, limit);
    }
  }

  @Roles("admin", "institute")
  @Get(':id')
  findOne(@Param('id') id: string,@Query("language") langauge:string) {
    return this.service.findOne(id,langauge);
  }

  @Roles("admin", "institute")
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAutoLoanDto) {
    return this.service.update(id, dto);
  }

  @Roles("admin", "institute")
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

}
