import { Test, TestingModule } from '@nestjs/testing';
import { BusinessAccountController } from './business-account.controller';

describe('BusinessAccountController', () => {
  let controller: BusinessAccountController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusinessAccountController],
    }).compile();

    controller = module.get<BusinessAccountController>(BusinessAccountController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
