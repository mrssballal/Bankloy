import { Test, TestingModule } from '@nestjs/testing';
import { DocumentCollectionService } from './document-collection.service';

describe('DocumentCollectionService', () => {
  let service: DocumentCollectionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DocumentCollectionService],
    }).compile();

    service = module.get<DocumentCollectionService>(DocumentCollectionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
