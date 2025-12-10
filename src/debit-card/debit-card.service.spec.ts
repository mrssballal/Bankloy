import { Test, TestingModule } from '@nestjs/testing';
import { DebitCardService } from './debit-card.service';

describe('DebitCardService', () => {
  let service: DebitCardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DebitCardService],
    }).compile();

    service = module.get<DebitCardService>(DebitCardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
