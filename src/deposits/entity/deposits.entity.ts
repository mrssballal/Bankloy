import { Lead } from 'src/leads/entity/leads.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

@Entity()
export class DepositRate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  currency_type: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  currency_type_khr: string;

  @Column()
  deposite_type: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  deposite_type_khr: string;

  @Column({ nullable: true })
  one_month: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  one_month_khr: string;

  @Column({ nullable: true })
  two_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  two_months_khr: string;

  @Column({ nullable: true })
  three_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  three_months_khr: string;

  @Column({ nullable: true })
  four_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  four_months_khr: string;

  @Column({ nullable: true })
  five_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  five_months_khr: string;

  @Column({ nullable: true })
  six_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  six_months_khr: string;

  @Column({ nullable: true })
  seven_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  seven_months_khr: string;

  @Column({ nullable: true })
  eight_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  eight_months_khr: string;

  @Column({ nullable: true })
  nine_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  nine_months_khr: string;

  @Column({ nullable: true })
  ten_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  ten_months_khr: string;

  @Column({ nullable: true })
  eleven_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  eleven_months_khr: string;

  @Column({ nullable: true })
  twelve_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  twelve_months_khr: string;

  @Column({ nullable: true })
  eighteen_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  eighteen_months_khr: string;

  @Column({ nullable: true })
  twenty_four_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  twenty_four_months_khr: string;

  @Column({ nullable: true })
  thirty_six_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  thirty_six_months_khr: string;

  @Column({ nullable: true })
  forty_eight_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  forty_eight_months_khr: string;

  @Column({ nullable: true })
  sixty_months: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  sixty_months_khr: string;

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

  @ManyToOne(() => Bank, (bank) => bank.depositRates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bank_id' })
  bank: Bank;

  @OneToMany(() => Lead, (lead) => lead.depositRate)
  leads: Lead[];
}

