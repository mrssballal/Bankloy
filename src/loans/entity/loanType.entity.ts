import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';
import { Loan } from './loan.entity';

@Entity()
export class LoanType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
    nullable: true
  })
  name_khr: string;

  @Column({ default: false })
  isMotorLoan: boolean;

  @OneToMany(() => Loan, (loan) => loan.loan_type)
  loans: Loan[];
}
