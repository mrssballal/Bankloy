import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from 'src/users/entity/user.entity';

@Entity()
export class InstituteKyc {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Step 1: Institution Details
  @Column({ nullable: true })
  institutionLegalName: string;

  @Column({ nullable: true })
  institutionType: string; // Enum could be used here if desired

  @Column({ nullable: true })
  registrationLicenseNumber: string;

  @Column({ nullable: true })
  taxRegistrationCertificateUpload: string;

  // Step 2: Branding & Address
  @Column({ nullable: true })
  headOfficeAddress: string;

  @Column({ nullable: true })
  websiteURL?: string;

  @Column({ nullable: true })
  logoUpload?: string;

  // Step 3: Authorized Contact Person
  @Column({ nullable: true })
  authorizedFullName: string;

  @Column({ nullable: true })
  authorizedDesignation: string;

  @Column({ nullable: true })
  authorizedContactEmail: string;

  @Column({ nullable: true })
  authorizedContactMobileNumber: string;

  @Column({ nullable: true })
  authorizationLetterUpload?: string;

  // Step 4: Compliance & Security
  @Column({ nullable: true })
  complianceLicenseUpload?: string;

  @Column({ nullable: true })
  regulatoryApprovalUpload?: string;

  @Column({ nullable: true })
  preferredLanguage?: string;

  @Column({ default: true })
  consentForTermsAndCondition?: boolean;

  // Relation to User
  @OneToOne(() => User, (user) => user.instituteKyc, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
