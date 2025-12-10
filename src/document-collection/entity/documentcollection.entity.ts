import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Lead } from 'src/leads/entity/leads.entity'

@Entity()
export class DocumentCollection {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  file_url: string;

  @Column({ default: 'pending' })
  status: string; // 'pending', 'uploaded', 'approved', 'rejected'

  @Column({ nullable: true })
  rejection_reason: string;

  @CreateDateColumn()
  submitted_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Many-to-One relationship with Lead
  @ManyToOne(() => Lead, (lead) => lead.documentCollections, {
    nullable: false,
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead;
}
