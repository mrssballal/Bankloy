import { Test, TestingModule } from '@nestjs/testing';
import { DocumentCollectionController } from './document-collection.controller';

describe('DocumentCollectionController', () => {
  let controller: DocumentCollectionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocumentCollectionController],
    }).compile();

    controller = module.get<DocumentCollectionController>(DocumentCollectionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
