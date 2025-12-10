import { Test, TestingModule } from '@nestjs/testing';
import { LoantypeService } from './loantype.service';

describe('LoantypeService', () => {
  let service: LoantypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LoantypeService],
    }).compile();

    service = module.get<LoantypeService>(LoantypeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
