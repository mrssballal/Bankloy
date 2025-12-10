// import { Controller } from '@nestjs/common';

// @Controller('commission')
// export class CommissionController {}
import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Query,
} from '@nestjs/common';
import { CommissionService } from './commission.service';
import { User } from 'src/users/entity/user.entity';
import {
    AgentCommissionKPI,
    CommissionSummary,
    ProductWiseCommissionData
} from './dtos/commission.dto';
import { CurrentUser } from 'src/auth/decorators/currentUser';
import { Roles } from 'src/auth/decorators/rolesDecorator';
import { Public } from 'src/auth/decorators/publicDecorator';

// @Public()
@Controller('commission')
export class CommissionController {
    constructor(private commissionService: CommissionService) { }

    @Roles("admin")
    @Get('admin/agents')
    async getAllAgents(@Query("limit") limit:number, @Query("page") page:number,@Query("search") search:string,@Query("agenttype") agent_user_type:string): Promise<User[]> {
        return await this.commissionService.findAllAgents(page,limit,search,agent_user_type);
    }

    @Get('admin/agents/:id')
    async getAgentById(
        @Param('id') id: string,
    ): Promise<User> {
        return await this.commissionService.findAgentById(id);
    }

    @Get('admin/kpi/all')
    async getCommissionKPI(): Promise<CommissionSummary> {
        return await this.commissionService.getCommissionKPI();
    }

    @Roles("admin")
    @Get('admin/kpi/agent/:id')
    async getAgentCommissionKPI(
        @Param('id') id: string,
    ): Promise<AgentCommissionKPI> {
        return await this.commissionService.getAgentCommissionKPI(id);
    }

    @Get('agent/kpi')
    async agentCommissionKPI(
        @CurrentUser("user_id") id: string,
    ): Promise<AgentCommissionKPI> {
        return await this.commissionService.getAgentCommissionKPI(id);
    }

    @Roles("admin")
    @Get('admin/kpi/product-wise')
    async getProductWiseCommission(): Promise<ProductWiseCommissionData> {
        return await this.commissionService.getProductWiseCommission();
    }
}

