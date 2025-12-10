import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class UserKyc {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, user => user.kyc)
  user: User;

  @Column({ nullable: true })
  full_name?: string;

  @Column({ type: 'date', nullable: true })
  date_of_birth?: Date;

  @Column({ nullable: true })
  gender?: string;

  @Column({ nullable: true })
  nationality?: string;

  @Column({ nullable: true })
  residential_address?: string;

  @Column({ nullable: true })
  national_id_number?: string;

  @Column({ nullable: true })
  upload_id_proof_front?: string;

  @Column({ nullable: true })
  upload_id_proof_back?: string;

  @Column({ nullable: true })
  upload_selfie_with_id?: string;

  @Column({ nullable: true })
  employment_status?: string;

  @Column({ nullable: true })
  monthly_income_range?: string;

  @Column({ nullable: true })
  purpose_of_account?: string;

  @Column({ nullable: true })
  preferred_language?: string;

  @Column({ default: 'pending', nullable: true })
  status?: string;

  @Column({ default: 'pending' })
  hyperverge_status?: string;

  @Column({ nullable: true })
  transaction_id?: string;

  @Column({ nullable: true })
  rejection_reason?: string;

  @CreateDateColumn({ nullable: true })
  submitted_at?: Date;

  @UpdateDateColumn({ nullable: true })
  updated_at?: Date;
}
