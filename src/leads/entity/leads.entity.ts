import { BusinessAccountInfo } from 'src/business-account/entity/business-account.entity';
import { CreditCard } from 'src/credit-card/entity/creditCard.entity';
import { DebitCard } from 'src/debit-card/entity/debitCard.entity';
import { DepositRate } from 'src/deposits/entity/deposits.entity';
import { Loan } from 'src/loans/entity/loan.entity';
import { Bank } from 'src/superadmin/banks/entity/bank.entity';
import { User } from 'src/users/entity/user.entity';
import { DocumentCollection } from 'src/document-collection/entity/documentcollection.entity'; // Import DocumentCollection
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  DeleteDateColumn,
} from 'typeorm';

@Entity()
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  product_type: string;

  @Column({ nullable: true })
  product_sub_type?: string;

  @Column()
  product_id: string;

  @Column({ default: "document_pending" })
  status: string;

  @Column({ nullable: true })
  rejected_reason?: string;

  @Column({ nullable: true })
  amount: number;

  @Column({ nullable: true })
  commission_amount: number;

  @Column({ default: false })
  commissionGranted: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at?: Date;

  // One-to-Many relationship with DocumentCollection
  @OneToMany(() => DocumentCollection, (documentCollection) => documentCollection.lead, { nullable: false, onDelete: 'CASCADE' })
  documentCollections: DocumentCollection[];

  @ManyToOne(() => Bank, (bank) => bank.leads, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bank_id' })
  bank: Bank;

  @ManyToOne(() => User, (user) => user.leads, { nullable: true, onDelete: 'SET NULL', cascade: ['update'] })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => CreditCard, (creditCard) => creditCard.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'credit_card_id' })
  creditCard?: CreditCard;

  @ManyToOne(() => DebitCard, (debitCard) => debitCard.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'debit_card_id' })
  debitCard?: DebitCard;

  @ManyToOne(() => Loan, (loan) => loan.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'loan_id' })
  loan?: Loan;

  @ManyToOne(() => DepositRate, (depositRate) => depositRate.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'deposit_rate_id' })
  depositRate?: DepositRate;

  @ManyToOne(() => BusinessAccountInfo, (businessAccount) => businessAccount.leads, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'business_account_id' })
  businessAccountInfo?: BusinessAccountInfo;
}
