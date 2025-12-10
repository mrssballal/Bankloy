import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn, DeleteDateColumn } from 'typeorm';
import { User } from 'src/users/entity/user.entity';
import { Message } from './messages.entity';

export enum status {
    PENDING = 'pending',
    CLOSED = 'closed',
}

@Entity()
export class Ticket {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    subject: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'enum', enum: status, default: status.PENDING })
    status: status;

    @ManyToOne(() => User, user => user.tickets, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @OneToMany(() => Message, message => message.ticket, { cascade: true })
    messages: Message[];

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deletedAt?: Date;
}
