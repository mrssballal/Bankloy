import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { Message } from './messages.entity';

@Entity()
export class Attachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  filename: string;

  @ManyToOne(() => Message, message => message.attachments, { nullable: false })
  @JoinColumn({ name: 'message_id' })
  message: Message;

  @CreateDateColumn()
  created_at: Date;
}
