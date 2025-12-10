// import { Lead } from 'src/leads/entity/leads.entity';
// import { Bank } from 'src/superadmin/banks/entity/bank.entity';
// import {
//     Entity,
//     PrimaryGeneratedColumn,
//     Column,
//     CreateDateColumn,
//     UpdateDateColumn,
//     JoinColumn,
//     ManyToOne,
//     OneToMany,
// } from 'typeorm';

// @Entity()
// export class BusinessAccountInfo {
//     @PrimaryGeneratedColumn()
//     id: number;

//     @Column()
//     account_category: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     account_category_khr: string;

//     @Column()
//     account_type: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     account_type_khr: string;

//     @Column()
//     account_sub_type: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     account_sub_type_khr: string;

//     @Column()
//     currency_type: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     currency_type_khr: string;

//     @Column({ nullable: true })
//     interest_rate_per_annum: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     interest_rate_per_annum_khr: string;

//     @Column({ nullable: true })
//     initial_opening_balance: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     initial_opening_balance_khr: string;

//     @Column({ nullable: true })
//     minimum_balance: string;

//     @Column({
//         type: 'varchar',
//         length: 255,
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     minimum_balance_khr: string;

//     @Column('text', { nullable: true })
//     benefits: string;

//     @Column({
//         type: 'text',
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     benefits_khr: string;

//     @Column('text', { nullable: true })
//     requirements_for_account_openings: string;

//     @Column({
//         type: 'text',
//         charset: 'utf8mb4',
//         collation: 'utf8mb4_unicode_ci',
//         nullable: true
//     })
//     requirements_for_account_openings_khr: string;

//     @Column('json', { nullable: true })
//     commission: {
//         commission: number;
//         commission_type: 'fixed' | 'percent';
//         commission_part_time: number;
//         commission_type_part_time: 'fixed' | 'percent';
//     };

//     @CreateDateColumn()
//     created_at: Date;

//     @UpdateDateColumn()
//     updated_at: Date;

//     @ManyToOne(() => Bank, (bank) => bank.businessAccountInfo, { onDelete: 'CASCADE' })
//     @JoinColumn({ name: 'bank_id' })
//     bank: Bank;

//     @OneToMany(() => Lead, (lead) => lead.businessAccountInfo)
//     leads: Lead[];
// }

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
export class BusinessAccountInfo {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    account_category: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    account_category_khr: string;

    @Column()
    account_type: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    account_type_khr: string;

    @Column()
    account_sub_type: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    account_sub_type_khr: string;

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

    @Column({ nullable: true })
    interest_rate_per_annum: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    interest_rate_per_annum_khr: string;

    @Column({ nullable: true })
    initial_opening_balance: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    initial_opening_balance_khr: string;

    @Column({ nullable: true })
    minimum_balance: string;

    @Column({
        type: 'varchar',
        length: 255,
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    minimum_balance_khr: string;

    @Column('text', { nullable: true })
    benefits: string;

    @Column({
        type: 'text',
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    benefits_khr: string;

    @Column('text', { nullable: true })
    requirements_for_account_openings: string;

    @Column({
        type: 'text',
        charset: 'utf8mb4',
        collation: 'utf8mb4_unicode_ci',
        nullable: true
    })
    requirements_for_account_openings_khr: string;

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

    @ManyToOne(() => Bank, (bank) => bank.businessAccountInfo, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'bank_id' })
    bank: Bank;

    @OneToMany(() => Lead, (lead) => lead.businessAccountInfo)
    leads: Lead[];
}

