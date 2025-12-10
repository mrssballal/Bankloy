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
  OneToOne,
  OneToMany,
} from 'typeorm';

@Entity()
// export class DebitCard {
//   @PrimaryGeneratedColumn()
//   id: number;

//   @Column()
//   card_category: string;

//   @Column()
//   card_type: string;

//   @Column()
//   card_name: string;

//   @Column({ nullable: true })
//   annual_fees_usd: string;

//   @Column({ nullable: true })
//   currency_conversion_fees: string;

//   @Column({ nullable: true })
//   daily_purchase_withdrawal_amount_usd: string;

//   @Column({ nullable: true })
//   purchase_withdraw_transaction_count: string;

//   @Column({ nullable: true })
//   card_validity_years: string;

//   @Column('text', { nullable: true })
//   remark: string;

//   @CreateDateColumn()
//   created_at: Date;

//   @UpdateDateColumn()
//   updated_at: Date;

//   @ManyToOne(() => Bank, (bank) => bank.debitCards, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'bank_id' })
//   bank: Bank;

//   @OneToMany(() => Lead, (lead) => lead.debitCard)
//   leads: Lead[];
// }

export class DebitCard {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  card_category: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  card_category_khr: string;

  @Column()
  card_type: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  card_type_khr: string;

  @Column()
  card_name: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  card_name_khr: string;

  @Column({ nullable: true })
  annual_fees_usd: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  annual_fees_usd_khr: string;

  @Column({ nullable: true })
  currency_conversion_fees: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  currency_conversion_fees_khr: string;

  @Column({ nullable: true })
  daily_purchase_withdrawal_amount_usd: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  daily_purchase_withdrawal_amount_usd_khr: string;

  @Column({ nullable: true })
  purchase_withdraw_transaction_count: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  purchase_withdraw_transaction_count_khr: string;

  @Column({ nullable: true })
  card_validity_years: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  card_validity_years_khr: string;

  @Column('text', { nullable: true })
  remark: string;

  @Column({
    type: 'text',
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  remark_khr: string;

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

  @ManyToOne(() => Bank, (bank) => bank.debitCards, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bank_id' })
  bank: Bank;

  @OneToMany(() => Lead, (lead) => lead.debitCard)
  leads: Lead[];
}

