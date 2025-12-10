import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, RelationId, UpdateDateColumn } from "typeorm";
import { Bank } from "src/superadmin/banks/entity/bank.entity";
import { UserKyc } from "./userkyc.entity";
import { DocumentCollection } from "src/document-collection/entity/documentcollection.entity";
import { Lead } from "src/leads/entity/leads.entity";
import { Notification } from "src/notification/entity/notification.entity";
import { InstituteKyc } from "./instituteKyc.entity";
import { Ticket } from "src/customer-support/entity/ticket.entity";

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  role: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  phone: string;

  @Column({ default: 0 })
  referred_amount: number;

  @Column({ default: 0 })
  comission_for_loans: number;

  @Column({ default: 0 })
  comission_for_savings: number;

  @Column({ default: 0 })
  comission_cards: number;

  @Column({ default: 0 })
  comission_insurance: number;

  @Column({ default: "pending" })
  referred_reward_status: string;

  @Column({ nullable: true })
  new_email: string;

  @Column({ default: "part_time" })
  agent_user_type: string;

  @Column({ nullable: true })
  new_phone: string;

  @Column({ default: '123456' })
  password: string;

  @Index()
  @Column({ nullable: true })
  referralCode?: string;

  @Column({ default: '855' })
  country_code: string;

  @Column({ type: 'int', nullable: true })
  email_otp: number;

  @Column({ type: 'int', nullable: true })
  phone_otp: number;

  @Column({ default: false })
  email_otp_used: boolean;

  @Column({ default: false })
  phone_otp_used: boolean;

  @Column({ default: 0 })
  phone_otp_attempts: number;

  @Column({ default: 0 })
  email_otp_attempts: number;

  @Column({ type: 'timestamp', nullable: true })
  email_otp_expiry: Date;

  @Column({ type: 'timestamp', nullable: true })
  phone_otp_expiry: Date;

  @Column({ default: false })
  phone_verified: boolean;

  @Column({ default: false })
  email_verified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  email_otp_cooldown: Date;

  @Column({ type: 'timestamp', nullable: true })
  phone_otp_cooldown: Date;

  @ManyToOne(() => Bank, (bank) => bank.users, { nullable: true })
  @JoinColumn({ name: "bank_id" })
  bank?: Bank;

  @OneToOne(() => UserKyc, (kyc) => kyc.user, { cascade: true, nullable: true })
  @JoinColumn({ name: 'kyc_id' })
  kyc?: UserKyc;

  @OneToOne(() => InstituteKyc, (instituteKyc) => instituteKyc.user, { cascade: true, nullable: true })
  @JoinColumn({ name: 'institute_kyc_id' })
  instituteKyc?: InstituteKyc;

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => Lead, (lead) => lead.user)
  leads: Lead[];

  @OneToMany(() => Ticket, (ticket) => ticket.user)
  tickets: Ticket[];

  @ManyToOne(() => User, (user) => user.referredUsers, { nullable: true, cascade: true })
  @JoinColumn({ name: "referral_id" })
  referredBy?: User;

  @CreateDateColumn()
  submitted_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => User, (user) => user.referredBy)
  referredUsers?: User[];
}
