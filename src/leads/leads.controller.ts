import { Body, Controller, Delete, Get, HttpCode, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Query, StreamableFile } from '@nestjs/common';
import { CreateLeadDto } from './dtos/createLeadDto';
import { Lead } from './entity/leads.entity';
import { LeadsService } from './leads.service';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { UpdateLeadDto } from './dtos/updateLeadDto';
import { Public } from 'src/auth/decorators/publicDecorator';
import { FindLeadsQueryDto } from './dtos/findleadQueryDto';
import { queryObjects } from 'v8';

@Controller('leads')
export class LeadsController {

    constructor(private readonly leadsService: LeadsService) { }

    // @Public()
    @Get('report')
    async generateLeadsReport(@Query() query: FindLeadsQueryDto): Promise<StreamableFile> {
        return await this.leadsService.generateLeadsReport(query);
    }

    @Public()
    @Get('report/excel')
    async generateExcelLeadsReport(@Query() query: FindLeadsQueryDto): Promise<StreamableFile> {
        return await this.leadsService.generateExcelLeadsReport(query);
    }
    // @Public()
    @Post()
    @HttpCode(200)
    async create(@Body() dto: CreateLeadDto, @CurrentUser("user_id") user_id: string): Promise<Lead> {
        return this.leadsService.create(dto, user_id);
    }

    @Roles("admin", "institute","agent")
    // @Public()
    @Get()
    async findAll(@Query() leadQueryDto: FindLeadsQueryDto, @CurrentUser("bank_id") token_bank_id: string): Promise<Lead[]> {
        return this.leadsService.findAllForAdmin(leadQueryDto, token_bank_id);
    }

    @Roles("institute")
    @Get("/bank")
    async findAllByBank(@CurrentUser("user_id") user_id: string, @Query('bank_id') bank_id: string): Promise<Lead[]> {
        return this.leadsService.findByBank(bank_id);
    }

    @Roles("user","agent")
    @Get("/user")
    async findAllByUser(@CurrentUser("user_id") user_id: string, @Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number, @Query('status') status?: string, @Query('product_type') product_type?: string, @Query('product_sub_type') product_sub_type?: string): Promise<Lead[]> {
        return this.leadsService.findByUser(user_id, status, product_type, product_sub_type, page, limit);
    }

    @Roles("agent")
    @Get("/agent")
    async findAllForAgent(@Query("user_id") user_id: string, @Query("page", ParseIntPipe) page: number, @Query("limit", ParseIntPipe) limit: number,@CurrentUser("user_id") agent_id:number, @Query('status') status?: string, @Query('product_type') product_type?: string, @Query('product_sub_type') product_sub_type?: string): Promise<Lead[]> {
        return this.leadsService.findByAgent(user_id, status, product_type, product_sub_type, page, limit,agent_id);
    }

    @Roles("agent")
    @Post("/agent/:id/lead")
    @HttpCode(200)
    async createLeadByAgent(@Body() dto: CreateLeadDto, @CurrentUser("user_id") agent_id: string ,@Param("id") user_id:string): Promise<Lead> {
        return this.leadsService.createLead(dto, user_id,agent_id);
    }

    @Roles("user")
    @Get("/user/banks")
    async findBanksByUser(@CurrentUser("user_id") user_id: string): Promise<Lead[]> {
        return this.leadsService.findBanksByUser(user_id);
    }


    @Public()
    @Patch(':id/status')
    // @Roles('institute', 'admin')
    // @Public()
    updateLeadStatus(
        @Param('id') id: string,
        @Body('status') status: string,
        @Body('amount',ParseIntPipe) amount :number
    ) {
        return this.leadsService.updateLeadStatus(id, status, amount);
    }

    @Patch(':id')
    updateLead(
        @Param('id') id: string,
        @Body() dto: UpdateLeadDto,
    ) {
        return this.leadsService.updateLead(id, dto);
    }

    @Roles("admin", "institute")
    // @Public()
    @Get('/leadskpi')
    fetchLeadKpis(@CurrentUser("bank_id") token_bank_id: string) {
        return this.leadsService.getLeadKpis(token_bank_id);
    }

    @Roles("admin", "institute")
    // @Public()
    @Get('/leadskpi/detailed')
    fetchLeadSubKpis(@Query("productType") product_type: string, @Query("kpiUnit") kpiUnit: string, @CurrentUser("bank_id") token_bank_id: string) {
        return this.leadsService.getSubtypesKpis(product_type, kpiUnit, token_bank_id);
    }

    @Roles("admin", "institute")
    // @Public()
    @Get('/leadskpi/monthly')
    fetchLeadGraphData(@Query("year") year: number, @CurrentUser("bank_id") token_bank_id: string) {
        return this.leadsService.getMonthlyLeadsKpis(year, token_bank_id);
    }
    
    @Delete(':id')
    async softDelete(@Param('id') id: string, @CurrentUser("bank_id") token_bank_id: string) {
        return this.leadsService.softDelete(id);
    }

    @Public()
    @Get("agent/lead/:id")
    async findOne(@Param() paramObject:any,@Query() queryObject:any)
    {
        return this.leadsService.findOne(paramObject.id,queryObject.producttype,queryObject.productsubtype)
    }
}
