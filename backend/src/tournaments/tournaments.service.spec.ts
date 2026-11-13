import { Test } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TournamentsService } from './tournaments.service.js';
import { PrismaService } from '../prisma.service.js';
import { MatchesService } from '../matches/matches.service.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TournamentType } from '../generated/prisma/enums.js';

// 1. Создаем глубокий мок для PrismaService
const mockPrismaService = {
  tournament: {
    create: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  tournamentRound: {
    create: vi.fn(),
  },
  tournamentMatch: {
    create: vi.fn(),
    update: vi.fn(),
  },
  // Важно: мок для транзакции, который выполняет переданную callback-функцию
  $transaction: vi.fn(),
};

// 2. Мок для MatchesService
const mockMatchesService = {
  getMatchesByTournamentId: vi.fn(),
};

describe('TournamentsService', () => {
  let service: TournamentsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        TournamentsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: MatchesService,
          useValue: mockMatchesService,
        },
      ],
    }).compile();

    service = module.get<TournamentsService>(TournamentsService);
    vi.clearAllMocks(); 
  });

  describe('create', () => {
    it('should create a tournament', async () => {
      const dto = { title: 'Test', type: TournamentType.CHAMPIONSHIP, sportType: 'FOOTBALL', maxParticipants: 4 };
      const userId = 1;
      const expectedResult = { id: 1, ...dto, creatorId: userId };

      mockPrismaService.tournament.create.mockResolvedValue(expectedResult);

      const result = await service.create(dto, userId);

      expect(result).toEqual(expectedResult);
      expect(mockPrismaService.tournament.create).toHaveBeenCalledWith({
        data: { ...dto, creatorId: userId },
      });
    });
  });

  describe('findAll', () => {
    it('should return an array of tournaments', async () => {
      const expectedResult = [{ id: 1, title: 'Test' }];
      mockPrismaService.tournament.findMany.mockResolvedValue(expectedResult);

      const result = await service.findAll();

      expect(result).toEqual(expectedResult);
      expect(mockPrismaService.tournament.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { teams: true } } },
      });
    });
  });

  describe('findByNameAndType', () => {
    it('should search by title and type', async () => {
      const expectedResult = [{ id: 1, title: 'Cup' }];
      mockPrismaService.tournament.findMany.mockResolvedValue(expectedResult);

      const result = await service.findByNameAndType('Cup', TournamentType.SINGLE_ELIMINATION);

      expect(result).toEqual(expectedResult);
      expect(mockPrismaService.tournament.findMany).toHaveBeenCalledWith({
        where: {
          title: { contains: 'Cup' },
          type: { equals: TournamentType.SINGLE_ELIMINATION },
        },
      });
    });

    it('should search by title only if type is undefined', async () => {
      mockPrismaService.tournament.findMany.mockResolvedValue([]);
      await service.findByNameAndType('Cup', undefined);
      
      expect(mockPrismaService.tournament.findMany).toHaveBeenCalledWith({
        where: {
          title: { contains: 'Cup' },
          type: undefined,
        },
      });
    });
  });

  describe('findById', () => {
    it('should return tournament by id', async () => {
      const expectedResult = { id: 1, title: 'Test' };
      mockPrismaService.tournament.findUnique.mockResolvedValue(expectedResult);

      const result = await service.findById(1);

      expect(result).toEqual(expectedResult);
      expect(mockPrismaService.tournament.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: expect.any(Object), 
      });
    });
  });

  describe('findByCreatorId', () => {
    it('should return tournaments by creator id', async () => {
      const expectedResult = [{ id: 1, creatorId: 5 }];
      mockPrismaService.tournament.findMany.mockResolvedValue(expectedResult);

      const result = await service.findByCreatorId(5);

      expect(result).toEqual(expectedResult);
      expect(mockPrismaService.tournament.findMany).toHaveBeenCalledWith({
        where: { creatorId: 5 },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { teams: true } } },
      });
    });
  });

  describe('startTournament', () => {
    beforeEach(() => {
      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return await callback(mockPrismaService);
      });
    });

    it('should throw NotFoundException if tournament does not exist', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue(null);

      await expect(service.startTournament(1)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if tournament is not in REGISTRATION', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue({
        id: 1,
        status: 'IN_PROGRESS',
        teams: [],
        maxParticipants: 4,
      });

      await expect(service.startTournament(1)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if not enough teams', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue({
        id: 1,
        status: 'REGISTRATION',
        type: TournamentType.CHAMPIONSHIP,
        teams: [{ id: 1 }], 
        maxParticipants: 4,
      });

      await expect(service.startTournament(1)).rejects.toThrow(BadRequestException);
    });
  });

  describe('endTournament', () => {
    it('should return undefined if tournament does not exist', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue(null);

      const result = await service.endTournament(1);
      expect(result).toBeUndefined();
    });

    it('should return undefined if there are no matches', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue({ id: 1, maxParticipants: 4 });
      mockMatchesService.getMatchesByTournamentId.mockResolvedValue([]);

      const result = await service.endTournament(1);
      expect(result).toBeUndefined();
    });

    it('should mark CHAMPIONSHIP as FINISHED if all matches are played', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue({
        id: 1,
        type: TournamentType.CHAMPIONSHIP,
        maxParticipants: 4,
      });
      mockMatchesService.getMatchesByTournamentId.mockResolvedValue(new Array(6).fill({ id: 1 }));
      mockPrismaService.tournament.update.mockResolvedValue({ id: 1, status: 'FINISHED' });

      const result = await service.endTournament(1);

      expect(mockPrismaService.tournament.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'FINISHED' },
      });
    });

    it('should keep tournament IN_PROGRESS if not all matches are played', async () => {
      mockPrismaService.tournament.findUnique.mockResolvedValue({
        id: 1,
        type: TournamentType.CHAMPIONSHIP,
        maxParticipants: 4, // Цель: 6 матчей
      });
      mockMatchesService.getMatchesByTournamentId.mockResolvedValue([{ id: 1 }]); // Только 1 матч
      mockPrismaService.tournament.update.mockResolvedValue({ id: 1, status: 'IN_PROGRESS' });

      const result = await service.endTournament(1);

      expect(mockPrismaService.tournament.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'IN_PROGRESS' },
      });
    });
  });
});