import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, JoinColumn } from 'typeorm';
import { Ticket } from './ticket.entity';
import { Attachment } from './attachments.entity';

export enum MessageDirection {
    INBOUND = 'inbound',
    OUTBOUND = 'outbound',
}

@Entity()
export class Message {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text', nullable: true })
    content: string;

    @Column({ type: 'enum', enum: MessageDirection })
    direction: MessageDirection;

    @ManyToOne(() => Ticket, ticket => ticket.messages, { nullable: false })
    @JoinColumn({ name: 'ticket_id' })
    ticket: Ticket;

    @OneToMany(() => Attachment, attachment => attachment.message, { cascade: true, eager: true })
    attachments: Attachment[];

    @CreateDateColumn()
    created_at: Date;
}
