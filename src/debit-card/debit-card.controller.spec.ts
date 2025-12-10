import { Test, TestingModule } from '@nestjs/testing';
import { DebitCardController } from './debit-card.controller';

describe('DebitCardController', () => {
  let controller: DebitCardController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DebitCardController],
    }).compile();

    controller = module.get<DebitCardController>(DebitCardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
