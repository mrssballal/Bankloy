// import { Body, Controller, Get, HttpCode, ParseBoolPipe, ParseIntPipe, Query } from '@nestjs/common';
// import { BusinessAccountService } from './business-account.service';
// import { Public } from 'src/auth/decorators/publicDecorator';
// import { CurrentUser } from 'src/auth/decorators/currentUser';

// @Controller('business-account')
// export class BusinessAccountController {
//     constructor(private readonly businessAccountService: BusinessAccountService) { }
//     // @Public()
//     @Get("personal")
//     @HttpCode(200)
//     uploadPersonalAccountsInfo() {
//         return this.businessAccountService.uploadPersonalBankAccountInfo()
//     }
//     // @Public()
//     @Get("business")
//     @HttpCode(200)
//     uploadBusinessAccountsInfo() {
//         return this.businessAccountService.uploadBusinessBankAccountInfo()
//     }
//     @Public()
//     @Get()
//     findAll(@Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number, @Query("isPersonal", ParseBoolPipe,) isPersonal: boolean,
//         @Query("accountType") account_type: string, @Query("initialOpeningBalance") intial_opening_balance: string, @Query("interest") interest_rate_per_annum: string, @Query("minimumBalance") minimum_balance: string, @Query("currency_type") currency_type: string) {
//         return this.businessAccountService.findAll(page, limit, isPersonal, account_type, intial_opening_balance, interest_rate_per_annum, minimum_balance, currency_type);
//     }
//     @Public()
//     @Get("/admin")
//     findAllForAdmin(@Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number, @Query("isPersonal", ParseBoolPipe) isPersonal: boolean,
//         @Query("accountType") account_type: string, @Query("initialOpeningBalance") intial_opening_balance: string, @Query("interest") interest_rate_per_annum: string, @Query("minimumBalance") minimum_balance: string, @Query("currency_type") currency_type: string, @CurrentUser("bank_id") bank_id: number) {
//         return this.businessAccountService.findAllForAdmin(page, limit, isPersonal, account_type, intial_opening_balance, interest_rate_per_annum, minimum_balance, currency_type,bank_id);
//     }
// }

import { Body, Controller, Delete, Get, HttpCode, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { BusinessAccountService } from './business-account.service';
import { Public } from 'src/auth/decorators/publicDecorator';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { CreateBusinessAccountDto } from './dto/create-business-account.dto';
import { UpdateBusinessAccountDto } from './dto/update-business-account.dto';

@Controller('business-account')
export class BusinessAccountController {
    constructor(private readonly businessAccountService: BusinessAccountService) { }

    @Public()
    @Get("personal")
    @HttpCode(200)
    uploadPersonalAccountsInfo() {
        return this.businessAccountService.uploadPersonalBankAccountInfo()
    }

    @Public()
    @Get("business")
    @HttpCode(200)
    uploadBusinessAccountsInfo() {
        return this.businessAccountService.uploadBusinessBankAccountInfo()
    }

    @Public()
    @Get()
    findAll(@Query() queries:any,@Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number, @Query("isPersonal", ParseBoolPipe,) isPersonal: boolean,
        @Query("accountType") account_type: string, @Query("initialOpeningBalance") intial_opening_balance: string, @Query("interest") interest_rate_per_annum: string, @Query("minimumBalance") minimum_balance: string, @Query("currency_type") currency_type: string,@Query("language") language: string = "ENG") {
        return this.businessAccountService.findAll(page, limit, isPersonal, account_type, intial_opening_balance, interest_rate_per_annum, minimum_balance, currency_type,language);
    }

    // @Public()
    @Get("/admin")
    findAllForAdmin(@Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number, @Query("isPersonal", ParseBoolPipe) isPersonal: boolean,
        @Query("accountType") account_type: string, @Query("initialOpeningBalance") intial_opening_balance: string, @Query("interest") interest_rate_per_annum: string, @Query("minimumBalance") minimum_balance: string, @Query("currency_type") currency_type: string, @Query("bank_id") bank_id: string, @CurrentUser("bank_id") bankId: string,    @Query("language") language: string = "ENG") {
        if (bankId) {
            return this.businessAccountService.findAllForAdmin(page, limit,language, isPersonal, account_type, intial_opening_balance, interest_rate_per_annum, minimum_balance, currency_type, bankId);
        }
        return this.businessAccountService.findAllForAdmin(page, limit,language, isPersonal, account_type, intial_opening_balance, interest_rate_per_annum, minimum_balance, currency_type, bank_id,);
    }

    // Create new business account
    @Public()
    @Post()
    @HttpCode(201)
    create(@Body() createDto: CreateBusinessAccountDto) {
        return this.businessAccountService.create(createDto);
    }

    // Get single business account by ID
    @Public()
    @Get(':id')
    @HttpCode(200)
    findOne(@Param('id') id: string,@Query("language") langauge:string) {
        return this.businessAccountService.findOne(id,langauge);
    }

    // Get accounts by bank ID
    @Public()
    @Get('bank/:bankId')
    @HttpCode(200)
    findByBankId(@Param('bankId') bankId: string) {
        return this.businessAccountService.findByBankId(bankId);
    }

    // Update business account
    @Public()
    @Patch(':id')
    @HttpCode(200)
    update(@Param('id') id:string, @Body() updateDto: UpdateBusinessAccountDto) {
        return this.businessAccountService.update(id, updateDto);
    }

    // Delete business account
    @Delete(':id')
    @HttpCode(200)
    remove(@Param('id') id: string) {
        return this.businessAccountService.remove(id);
    }
}

