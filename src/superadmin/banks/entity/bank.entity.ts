import { BusinessAccountInfo } from 'src/business-account/entity/business-account.entity';
import { CreditCard } from 'src/credit-card/entity/creditCard.entity';
import { DebitCard } from 'src/debit-card/entity/debitCard.entity';
import { DepositRate } from 'src/deposits/entity/deposits.entity';
import { DocumentCollection } from 'src/document-collection/entity/documentcollection.entity';
import { Lead } from 'src/leads/entity/leads.entity';
import { Loan } from 'src/loans/entity/loan.entity';
import { User } from 'src/users/entity/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity()
export class Bank {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  bank_name: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  bank_name_khr: string;

  @Column()
  type: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  type_khr: string;

  @OneToMany(() => User, (user) => user.bank)
  users: User[];

  @OneToMany(() => Lead, (lead) => lead.bank)
  leads: Lead[];

  @OneToMany(() => DepositRate, (rate) => rate.bank)
  depositRates: DepositRate[];

  @OneToMany(() => Loan, (loan) => loan.bank)
  loans: Loan[];

  @OneToMany(() => BusinessAccountInfo, (accountInfo) => accountInfo.bank)
  businessAccountInfo: BusinessAccountInfo[];

  @OneToMany(() => DebitCard, (debitCard) => debitCard.bank)
  debitCards: DebitCard[];

  @OneToMany(() => CreditCard, (creditCard) => creditCard.bank)
  creditCards: CreditCard[];
}
