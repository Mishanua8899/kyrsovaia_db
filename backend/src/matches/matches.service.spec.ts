import { Test } from "@nestjs/testing";
import { NotFoundException, BadRequestException } from "@nestjs/common";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { MatchesService } from "./matches.service.js";
import { PrismaService } from "../prisma.service.js";

describe("MatchesService", () => {
  let service: MatchesService;
  let prisma: PrismaService;

  const mockPrisma = {
    tournamentMatch: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    tournament: {
      findFirst: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        MatchesService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<MatchesService>(MatchesService);
    prisma = module.get<PrismaService>(PrismaService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("getMatches", () => {
    it("should return matches for user's tournaments", async () => {
      const userId = 1;
      const mockMatches = [
        { id: 1, team1Score: 10, team2Score: 5 },
        { id: 2, team1Score: 8, team2Score: 12 },
      ];

      mockPrisma.tournamentMatch.findMany.mockResolvedValue(mockMatches);

      const result = await service.getMatches(userId);

      expect(mockPrisma.tournamentMatch.findMany).toHaveBeenCalledWith({
        where: {
          round: {
            tournament: {
              creatorId: userId,
            },
          },
          team1Score: { not: null },
          team2Score: { not: null },
        },
        include: {
          round: true,
          team1: true,
          team2: true,
          winner: true,
        },
        orderBy: [
          { roundId: "asc" },
          { matchNumberInRound: "asc" },
        ],
      });
      expect(result).toEqual(mockMatches);
    });
  });

  describe("getAllMatches", () => {
    it("should return all completed matches", async () => {
      const mockMatches = [
        { id: 1, team1Score: 10, team2Score: 5 },
        { id: 2, team1Score: 8, team2Score: 12 },
      ];

      mockPrisma.tournamentMatch.findMany.mockResolvedValue(mockMatches);

      const result = await service.getAllMatches();

      expect(mockPrisma.tournamentMatch.findMany).toHaveBeenCalledWith({
        where: {
          team1Score: { not: null },
          team2Score: { not: null },
        },
        include: {
          round: true,
          team1: true,
          team2: true,
          winner: true,
        },
        orderBy: [
          { roundId: "asc" },
          { matchNumberInRound: "asc" },
        ],
      });
      expect(result).toEqual(mockMatches);
    });
  });

  describe("getMatchesByTournamentId", () => {
    it("should return matches for specific tournament", async () => {
      const tournamentId = 5;
      const mockMatches = [{ id: 1, team1Score: 10, team2Score: 5 }];

      mockPrisma.tournamentMatch.findMany.mockResolvedValue(mockMatches);

      const result = await service.getMatchesByTournamentId(tournamentId);

      expect(mockPrisma.tournamentMatch.findMany).toHaveBeenCalledWith({
        where: {
          round: { tournamentId },
          team1Score: { not: null },
          team2Score: { not: null },
        },
        include: {
          round: true,
          team1: true,
          team2: true,
          winner: true,
        },
      });
      expect(result).toEqual(mockMatches);
    });
  });

  describe("updateMatch", () => {
    const matchId = 1;
    const dto = { team1Score: 10, team2Score: 5 };

    const mockMatch = {
      id: matchId,
      team1Id: 1,
      team2Id: 2,
      nextMatchId: null,
      nextMatchSlot: null,
    };

    const mockTournament = {
      id: 1,
      type: "SINGLE_ELIMINATION",
      sportType: "FOOTBALL",
    };

    it("should throw NotFoundException if match not found", async () => {
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(null);

      await expect(service.updateMatch(matchId, dto)).rejects.toThrow(
        NotFoundException
      );
      await expect(service.updateMatch(matchId, dto)).rejects.toThrow(
        "Матч не найден"
      );
    });

    it("should throw BadRequestException for draw in basketball", async () => {
      const drawDto = { team1Score: 10, team2Score: 10 };
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue({
        ...mockTournament,
        sportType: "BASKETBALL",
      });

      await expect(service.updateMatch(matchId, drawDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.updateMatch(matchId, drawDto)).rejects.toThrow(
        "Невозможен ничейный матч в баскетболе"
      );
    });

    it("should throw BadRequestException for draw in single elimination", async () => {
      const drawDto = { team1Score: 10, team2Score: 10 };
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue({
        ...mockTournament,
        type: "SINGLE_ELIMINATION",
      });

      await expect(service.updateMatch(matchId, drawDto)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.updateMatch(matchId, drawDto)).rejects.toThrow(
        "Невозможен ничейный матч в плейофф"
      );
    });

    it("should update match with team1 as winner", async () => {
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update.mockResolvedValue({
        ...mockMatch,
        team1Score: dto.team1Score,
        team2Score: dto.team2Score,
        winnerId: mockMatch.team1Id,
      });

      const result = await service.updateMatch(matchId, dto);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledWith({
        where: { id: matchId },
        data: {
          team1Score: dto.team1Score,
          team2Score: dto.team2Score,
          winnerId: mockMatch.team1Id,
        },
        include: {
          team1: true,
          team2: true,
          winner: true,
        },
      });
      expect(result.winnerId).toBe(mockMatch.team1Id);
    });

    it("should update match with team2 as winner", async () => {
      const dto2 = { team1Score: 5, team2Score: 10 };
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update.mockResolvedValue({
        ...mockMatch,
        team1Score: dto2.team1Score,
        team2Score: dto2.team2Score,
        winnerId: mockMatch.team2Id,
      });

      const result = await service.updateMatch(matchId, dto2);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledWith({
        where: { id: matchId },
        data: {
          team1Score: dto2.team1Score,
          team2Score: dto2.team2Score,
          winnerId: mockMatch.team2Id,
        },
        include: {
          team1: true,
          team2: true,
          winner: true,
        },
      });
      expect(result.winnerId).toBe(mockMatch.team2Id);
    });

    it("should allow draw for non-basketball and non-playoff tournament", async () => {
      const drawDto = { team1Score: 10, team2Score: 10 };
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update.mockResolvedValue({
        ...mockMatch,
        team1Score: drawDto.team1Score,
        team2Score: drawDto.team2Score,
        winnerId: null,
      });

      const result = await service.updateMatch(matchId, drawDto);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledWith({
        where: { id: matchId },
        data: {
          team1Score: drawDto.team1Score,
          team2Score: drawDto.team2Score,
          winnerId: null,
        },
        include: {
          team1: true,
          team2: true,
          winner: true,
        },
      });
      expect(result.winnerId).toBeNull();
    });

    it("should update next match when nextMatchId exists and slot is P1", async () => {
      const matchWithNext = {
        ...mockMatch,
        nextMatchId: 2,
        nextMatchSlot: "P1",
      };
      const winnerId = mockMatch.team1Id;

      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(matchWithNext);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update
        .mockResolvedValueOnce({
          ...matchWithNext,
          team1Score: dto.team1Score,
          team2Score: dto.team2Score,
          winnerId,
        })
        .mockResolvedValueOnce({ id: 2 });

      const result = await service.updateMatch(matchId, dto);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledTimes(2);
      expect(mockPrisma.tournamentMatch.update).toHaveBeenNthCalledWith(2, {
        where: { id: 2 },
        data: {
          team1Id: winnerId,
          team1Score: null,
          team2Score: null,
          winnerId: null,
        },
      });
    });

    it("should update next match when nextMatchId exists and slot is P2", async () => {
      const matchWithNext = {
        ...mockMatch,
        nextMatchId: 2,
        nextMatchSlot: "P2",
      };
      const winnerId = mockMatch.team1Id;

      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(matchWithNext);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update
        .mockResolvedValueOnce({
          ...matchWithNext,
          team1Score: dto.team1Score,
          team2Score: dto.team2Score,
          winnerId,
        })
        .mockResolvedValueOnce({ id: 2 });

      const result = await service.updateMatch(matchId, dto);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledTimes(2);
      expect(mockPrisma.tournamentMatch.update).toHaveBeenNthCalledWith(2, {
        where: { id: 2 },
        data: {
          team2Id: winnerId,
          team1Score: null,
          team2Score: null,
          winnerId: null,
        },
      });
    });

    it("should not update next match when nextMatchId is null", async () => {
      mockPrisma.tournamentMatch.findUnique.mockResolvedValue(mockMatch);
      mockPrisma.tournament.findFirst.mockResolvedValue(mockTournament);
      mockPrisma.tournamentMatch.update.mockResolvedValue({
        ...mockMatch,
        team1Score: dto.team1Score,
        team2Score: dto.team2Score,
        winnerId: mockMatch.team1Id,
      });

      await service.updateMatch(matchId, dto);

      expect(mockPrisma.tournamentMatch.update).toHaveBeenCalledTimes(1);
    });
  });
});