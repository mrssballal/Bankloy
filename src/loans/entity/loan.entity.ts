import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { LoanType } from './loanType.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { Lead } from 'src/leads/entity/leads.entity';

@Entity()
export class Loan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Bank, (bank) => bank.loans)
  @JoinColumn({ name: 'bank_id' })
  bank: Bank;

  @ManyToOne(() => LoanType)
  @JoinColumn({ name: 'loanType_id' })
  loan_type: LoanType;

  @Column({ nullable: true })
  loan_sub_type: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  loan_sub_type_khr: string;

  @Column({ nullable: true })
  rate_of_interest_usd?: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  rate_of_interest_usd_khr?: string;

  @Column({ nullable: true })
  rate_of_interest_khr?: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  rate_of_interest_khr_khr?: string;

  @Column({ nullable: true })
  rate_of_interest_old_vehicle_usd?: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  rate_of_interest_old_vehicle_usd_khr?: string;

  @Column({ nullable: true })
  rate_of_interest_new_vehicle_usd?: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  rate_of_interest_new_vehicle_usd_khr?: string;

  @Column({ nullable: true })
  vehicle_type?: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  vehicle_type_khr?: string;

  @Column({ length: 1000 })
  conditions: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  conditions_khr: string;

  @Column({ length: 1000 })
  loan_period: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  loan_period_khr: string;

  @Column({ length: 1000 })
  loan_amount: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  loan_amount_khr: string;

  @Column()
  minimum_loan_amount_usd: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  minimum_loan_amount_usd_khr: string;

  @Column()
  maximum_loan_amount_usd: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  maximum_loan_amount_usd_khr: string;

  @Column()
  minimum_loan_amount_khr: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  minimum_loan_amount_khr_khr: string;

  @Column()
  maximum_loan_amount_khr: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  maximum_loan_amount_khr_khr: string;

  @Column()
  minimum_loan_period: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  minimum_loan_period_khr: string;

  @Column()
  maximum_loan_period: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  maximum_loan_period_khr: string;

  @Column('json', { nullable: true })
  commission: {
    commission: number;
    commission_type: 'fixed' | 'percent';
    commission_part_time: number;
    commission_type_part_time: 'fixed' | 'percent';
  };

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Lead, (lead) => lead.loan, { nullable: true, onDelete: 'SET NULL' })
  leads: Lead[];
}

