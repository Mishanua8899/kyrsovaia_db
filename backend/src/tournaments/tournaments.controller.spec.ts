import { Test } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TournamentsController } from './tournaments.controller.js';
import { TournamentsService } from './tournaments.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.controller.js';

describe('TournamentsController', () => {
  let controller: TournamentsController;
  let service: TournamentsService;

  const mockTournamentsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findByNameAndType: vi.fn(),
    findByCreatorId: vi.fn(),
    findById: vi.fn(),
    startTournament: vi.fn(),
    endTournament: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [TournamentsController],
      providers: [
        {
          provide: TournamentsService,
          useValue: mockTournamentsService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({
        canActivate: () => true, 
      })
      .compile();

    controller = module.get<TournamentsController>(TournamentsController);
    service = module.get<TournamentsService>(TournamentsService);

    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of tournaments', async () => {
      const result = [{ id: 1, title: 'Test Tournament' }];
      mockTournamentsService.findAll.mockResolvedValue(result);

      expect(await controller.findAll()).toBe(result);
      expect(mockTournamentsService.findAll).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create a tournament', async () => {
      const dto = { 
        title: 'New Tournament', 
        type: 'CHAMPIONSHIP', 
        sportType: 'FOOTBALL', 
        maxParticipants: 4 
      };
      const mockReq = { user: { userId: 42 } } as AuthRequest; 
      const result = { id: 1, ...dto, creatorId: 42 };

      mockTournamentsService.create.mockResolvedValue(result);

      expect(await controller.create(dto, mockReq)).toBe(result);
      expect(mockTournamentsService.create).toHaveBeenCalledWith(dto, 42);
    });
  });

  describe('findByNameAndType', () => {
    it('should search tournaments by name and type', async () => {
      const result = [{ id: 1, title: 'Cup' }];
      mockTournamentsService.findByNameAndType.mockResolvedValue(result);

      expect(await controller.findByNameAndType('Cup', 'SINGLE_ELIMINATION')).toBe(result);
      expect(mockTournamentsService.findByNameAndType).toHaveBeenCalledWith('Cup', 'SINGLE_ELIMINATION');
    });
  });

  describe('findMyTournaments', () => {
    it('should find tournaments by creator id', async () => {
      const mockReq = { user: { userId: 42 } } as AuthRequest;
      const result = [{ id: 1, creatorId: 42 }];
      
      mockTournamentsService.findByCreatorId.mockResolvedValue(result);

      expect(await controller.findMyTournaments(mockReq)).toBe(result);
      expect(mockTournamentsService.findByCreatorId).toHaveBeenCalledWith(42);
    });
  });

  describe('findById', () => {
    it('should find tournament by id', async () => {
      const result = { id: 1, title: 'Test' };
      mockTournamentsService.findById.mockResolvedValue(result);

      expect(await controller.findById(1)).toBe(result);
      expect(mockTournamentsService.findById).toHaveBeenCalledWith(1);
    });
  });

  describe('startTournament', () => {
    it('should start tournament', async () => {
      const result = { id: 1, status: 'IN_PROGRESS' };
      mockTournamentsService.startTournament.mockResolvedValue(result);

      expect(await controller.startTournament(1)).toBe(result);
      expect(mockTournamentsService.startTournament).toHaveBeenCalledWith(1);
    });
  });

  describe('endTournament', () => {
    it('should end tournament', async () => {
      const result = { id: 1, status: 'FINISHED' };
      mockTournamentsService.endTournament.mockResolvedValue(result);

      expect(await controller.endTournament(1)).toBe(result);
      expect(mockTournamentsService.endTournament).toHaveBeenCalledWith(1);
    });
  });
});