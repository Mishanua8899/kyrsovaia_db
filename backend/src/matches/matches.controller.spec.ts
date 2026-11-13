import { Test } from "@nestjs/testing";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { MatchesController } from "./matches.controller.js";
import { MatchesService } from "./matches.service.js";
import { UpdateMatchDTO } from "./matches.dto.js";

describe("MatchesController", () => {
  let controller: MatchesController;
  let service: MatchesService;

  const mockMatchesService = {
    getAllMatches: vi.fn(),
    getMatchesByTournamentId: vi.fn(),
    getMatches: vi.fn(),
    updateMatch: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [MatchesController],
      providers: [
        {
          provide: MatchesService,
          useValue: mockMatchesService,
        },
      ],
    }).compile();

    controller = module.get<MatchesController>(MatchesController);
    service = module.get<MatchesService>(MatchesService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("getAllMatches (GET /matches/getAll)", () => {
    it("should call MatchesService.getAllMatches and return result", async () => {
      const mockMatches = [
        { id: 1, team1Score: 10, team2Score: 5 },
        { id: 2, team1Score: 8, team2Score: 12 },
      ];

      mockMatchesService.getAllMatches.mockResolvedValue(mockMatches);

      const result = await controller.getAllMatches();

      expect(mockMatchesService.getAllMatches).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockMatches);
    });
  });

  describe("getMatchesByTournament (GET /matches/getByTournament/:id)", () => {
    it("should call MatchesService.getMatchesByTournamentId with correct tournamentId", async () => {
      const tournamentId = 5;
      const mockMatches = [{ id: 1, round: { tournamentId } }];

      mockMatchesService.getMatchesByTournamentId.mockResolvedValue(mockMatches);

      const result = await controller.getMatchesByTournament(tournamentId);

      expect(mockMatchesService.getMatchesByTournamentId).toHaveBeenCalledTimes(1);
      expect(mockMatchesService.getMatchesByTournamentId).toHaveBeenCalledWith(tournamentId);
      expect(result).toEqual(mockMatches);
    });
  });

  describe("getMatches (GET /matches/get/:userId)", () => {
    it("should call MatchesService.getMatches with correct userId", async () => {
      const userId = 10;
      const mockMatches = [{ id: 1, round: { tournament: { creatorId: userId } } }];

      mockMatchesService.getMatches.mockResolvedValue(mockMatches);

      const result = await controller.getMatches(userId);

      expect(mockMatchesService.getMatches).toHaveBeenCalledTimes(1);
      expect(mockMatchesService.getMatches).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockMatches);
    });
  });

  describe("updateMatch (PATCH /matches/:id)", () => {
    it("should call MatchesService.updateMatch with correct arguments and return result", async () => {
      const matchId = 1;
      const dto: UpdateMatchDTO = { team1Score: 10, team2Score: 5 };
      const mockUpdatedMatch = {
        id: matchId,
        team1Score: 10,
        team2Score: 5,
        winnerId: 1,
      };

      mockMatchesService.updateMatch.mockResolvedValue(mockUpdatedMatch);

      const result = await controller.updateMatch(matchId, dto);

      expect(mockMatchesService.updateMatch).toHaveBeenCalledTimes(1);
      expect(mockMatchesService.updateMatch).toHaveBeenCalledWith(matchId, dto);
      expect(result).toEqual(mockUpdatedMatch);
    });

    it("should propagate NotFoundException from service", async () => {
      const matchId = 999;
      const dto: UpdateMatchDTO = { team1Score: 10, team2Score: 5 };

      mockMatchesService.updateMatch.mockRejectedValue(new Error("Матч не найден"));

      await expect(controller.updateMatch(matchId, dto)).rejects.toThrow("Матч не найден");
    });

    it("should propagate BadRequestException for invalid draw in basketball", async () => {
      const matchId = 1;
      const dto: UpdateMatchDTO = { team1Score: 10, team2Score: 10 };

      mockMatchesService.updateMatch.mockRejectedValue(
        new Error("Невозможен ничейный матч в баскетболе")
      );

      await expect(controller.updateMatch(matchId, dto)).rejects.toThrow(
        "Невозможен ничейный матч в баскетболе"
      );
    });
  });
});