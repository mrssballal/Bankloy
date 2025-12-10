// import { Injectable } from '@nestjs/common';

// @Injectable()
// export class CommissionService {}

// commission.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpException, InternalServerErrorException } from '@nestjs/common';
import { User } from 'src/users/entity/user.entity';

interface AgentCommissionKPI {
    agentId: string;
    email: string;
    phone: string;
    agentUserType: string;
    totalCommission: number;
    commissionForLoans: number;
    commissionForSavings: number;
    commissionCards: number;
    commissionInsurance: number;
    referredAmount: number;
    referredRewardStatus: string;
}

interface CommissionSummary {
    totalAgents: number;
    aggregatedCommission: {
        total: number;
        loans: number;
        savings: number;
        cards: number;
        insurance: number;
    };
    agents: AgentCommissionKPI[];
}

@Injectable()
export class CommissionService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    //   async findAllAgents(): Promise<User[]> {
    //     try {
    //       const agents = await this.userRepository.find({
    //         where: { role: 'agent' },
    //         relations: ['bank', 'referredBy'],
    //         select: [
    //           'id',
    //           'email',
    //           'phone',
    //           'role',
    //           'agent_user_type',
    //           'comission_for_loans',
    //           'comission_for_savings',
    //           'comission_cards',
    //           'comission_insurance',
    //           'referred_amount',
    //           'referred_reward_status',
    //           'submitted_at',
    //           'updated_at',
    //         ],
    //         order: {
    //           id: 'DESC',
    //         },
    //       });

    //       if (!agents || agents.length === 0) {
    //         throw new HttpException('No agents found', 404);
    //       }

    //       return agents;
    //     } catch (error) {
    //       console.error('Error fetching agents:', error);
    //       if (error instanceof HttpException) {
    //         throw error;
    //       }
    //       throw new InternalServerErrorException('Failed to fetch agents', {
    //         cause: error,
    //       });
    //     }
    //   }
    async findAllAgents(
        page: number,
        limit: number,
        search?: string,
        agentUserType?: string
    ): Promise<any> {
        try {
            // Validation and defaults
            if (page < 1) page = 1;
            if (limit < 1) limit = 10;
            if (limit > 100) limit = 100;

            const skip = (page - 1) * limit;

            // Build dynamic query using QueryBuilder
            const queryBuilder = this.userRepository
                .createQueryBuilder('user')
                .leftJoinAndSelect('user.bank', 'bank')
                .leftJoinAndSelect('user.referredBy', 'referredBy')
                .select([
                    'user.id',
                    'user.email',
                    'user.phone',
                    'user.role',
                    'user.agent_user_type',
                    // 'user.comission_for_loans',
                    // 'user.comission_for_savings',
                    // 'user.comission_cards',
                    // 'user.comission_insurance',
                    'user.referred_amount',
                    // 'user.referred_reward_status',
                    // 'user.submitted_at',
                    // 'user.updated_at',
                    // 'bank.id',
                    // 'bank.bank_name',
                    // 'referredBy.id',
                    // 'referredBy.email',
                ])
                .where('user.role = :role', { role: 'agent' });

            // Apply agent_user_type filter if provided
            if (agentUserType && agentUserType.trim()) {
                queryBuilder.andWhere('user.agent_user_type = :agentUserType', {
                    agentUserType: agentUserType.trim()
                });
            }

            // Apply search filter (matches email and phone)
            if (search && search.trim()) {
                queryBuilder.andWhere(`(
        LOWER(user.email) LIKE LOWER(:search) OR
        LOWER(user.phone) LIKE LOWER(:search)
      )`, { search: `%${search.trim()}%` });
            }

            // Default sorting by id DESC
            queryBuilder.orderBy('user.id', 'DESC');

            // Get total count before pagination
            const totalCount = await queryBuilder.getCount();

            // Apply pagination
            const agents = await queryBuilder
                .skip(skip)
                .take(limit)
                .getMany();

            if (!agents || agents.length === 0) {
                return {
                    message: 'No agents found',
                    data: [],
                    pagination: {
                        currentPage: page,
                        limit,
                        totalRecords: totalCount,
                        totalPages: Math.ceil(totalCount / limit),
                        hasNextPage: false,
                        hasPreviousPage: false,
                    },
                };
            }

            // Calculate pagination metadata
            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;

            return {
                message: 'Agents fetched successfully',
                data: agents,
                pagination: {
                    currentPage: page,
                    limit,
                    totalRecords: totalCount,
                    totalPages,
                    hasNextPage,
                    hasPreviousPage,
                },
            };
        } catch (error) {
            console.error('Error fetching agents:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch agents', {
                cause: error,
            });
        }
    }

    async findAgentById(id: string): Promise<User> {
        try {
            const agent = await this.userRepository.findOne({
                where: { id, role: 'agent' },
                relations: ['bank', 'referredBy', 'referredUsers'],
            });

            if (!agent) {
                throw new HttpException('Agent not found', 404);
            }

            return agent;
        } catch (error) {
            console.error('Error finding agent:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch agent', {
                cause: error,
            });
        }
    }

    async getCommissionKPI(): Promise<CommissionSummary> {
        try {
            const agents = await this.userRepository.find({
                where: { role: 'agent' },
                relations: ['bank'],
            });

            if (!agents || agents.length === 0) {
                throw new HttpException('No agents found', 404);
            }

            const agentKPIs: AgentCommissionKPI[] = agents.map((agent) => ({
                agentId: agent.id,
                email: agent.email,
                phone: agent.phone,
                agentUserType: agent.agent_user_type,
                totalCommission:
                    agent.comission_for_loans +
                    agent.comission_for_savings +
                    agent.comission_cards +
                    agent.comission_insurance,
                commissionForLoans: agent.comission_for_loans,
                commissionForSavings: agent.comission_for_savings,
                commissionCards: agent.comission_cards,
                commissionInsurance: agent.comission_insurance,
                referredAmount: agent.referred_amount,
                referredRewardStatus: agent.referred_reward_status,
            }));

            const aggregatedCommission = agentKPIs.reduce(
                (acc, agent) => ({
                    total: acc.total + agent.totalCommission,
                    loans: acc.loans + agent.commissionForLoans,
                    savings: acc.savings + agent.commissionForSavings,
                    cards: acc.cards + agent.commissionCards,
                    insurance: acc.insurance + agent.commissionInsurance,
                }),
                { total: 0, loans: 0, savings: 0, cards: 0, insurance: 0 },
            );

            return {
                totalAgents: agents.length,
                aggregatedCommission,
                agents: agentKPIs,
            };
        } catch (error) {
            console.error('Error fetching commission KPI:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException('Failed to fetch commission KPI', {
                cause: error,
            });
        }
    }

    async getAgentCommissionKPI(id: string): Promise<AgentCommissionKPI> {
        try {
            const agent = await this.userRepository.findOne({
                where: { id, role: 'agent' },
            });

            if (!agent) {
                throw new HttpException('Agent not found', 404);
            }

            return {
                agentId: agent.id,
                email: agent.email,
                phone: agent.phone,
                agentUserType: agent.agent_user_type,
                totalCommission:
                    agent.comission_for_loans +
                    agent.comission_for_savings +
                    agent.comission_cards +
                    agent.comission_insurance,
                commissionForLoans: agent.comission_for_loans,
                commissionForSavings: agent.comission_for_savings,
                commissionCards: agent.comission_cards,
                commissionInsurance: agent.comission_insurance,
                referredAmount: agent.referred_amount,
                referredRewardStatus: agent.referred_reward_status,
            };
        } catch (error) {
            console.error('Error fetching agent commission KPI:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException(
                'Failed to fetch agent commission KPI',
                { cause: error },
            );
        }
    }

    async getProductWiseCommission(): Promise<{
        products: {
            loans: number;
            savings: number;
            cards: number;
            insurance: number;
        };
        breakdown: {
            product: string;
            totalAgents: number;
            averageCommission: number;
            totalCommission: number;
        }[];
    }> {
        try {
            const agents = await this.userRepository.find({
                where: { role: 'agent' },
            });

            if (!agents || agents.length === 0) {
                throw new HttpException('No agents found', 404);
            }

            const totalLoans = agents.reduce(
                (sum, agent) => sum + agent.comission_for_loans,
                0,
            );
            const totalSavings = agents.reduce(
                (sum, agent) => sum + agent.comission_for_savings,
                0,
            );
            const totalCards = agents.reduce(
                (sum, agent) => sum + agent.comission_cards,
                0,
            );
            const totalInsurance = agents.reduce(
                (sum, agent) => sum + agent.comission_insurance,
                0,
            );

            const agentsWithLoans = agents.filter(
                (a) => a.comission_for_loans > 0,
            ).length;
            const agentsWithSavings = agents.filter(
                (a) => a.comission_for_savings > 0,
            ).length;
            const agentsWithCards = agents.filter((a) => a.comission_cards > 0)
                .length;
            const agentsWithInsurance = agents.filter(
                (a) => a.comission_insurance > 0,
            ).length;

            return {
                products: {
                    loans: totalLoans,
                    savings: totalSavings,
                    cards: totalCards,
                    insurance: totalInsurance,
                },
                breakdown: [
                    {
                        product: 'Loans',
                        totalAgents: agentsWithLoans,
                        averageCommission:
                            agentsWithLoans > 0 ? totalLoans / agentsWithLoans : 0,
                        totalCommission: totalLoans,
                    },
                    {
                        product: 'Savings',
                        totalAgents: agentsWithSavings,
                        averageCommission:
                            agentsWithSavings > 0 ? totalSavings / agentsWithSavings : 0,
                        totalCommission: totalSavings,
                    },
                    {
                        product: 'Cards',
                        totalAgents: agentsWithCards,
                        averageCommission:
                            agentsWithCards > 0 ? totalCards / agentsWithCards : 0,
                        totalCommission: totalCards,
                    },
                    {
                        product: 'Insurance',
                        totalAgents: agentsWithInsurance,
                        averageCommission:
                            agentsWithInsurance > 0
                                ? totalInsurance / agentsWithInsurance
                                : 0,
                        totalCommission: totalInsurance,
                    },
                ],
            };
        } catch (error) {
            console.error('Error fetching product-wise commission:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException(
                'Failed to fetch product-wise commission',
                { cause: error },
            );
        }
    }
}
