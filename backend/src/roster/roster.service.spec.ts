import { Test } from "@nestjs/testing";
import { BadRequestException } from "@nestjs/common";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { RosterService } from "./roster.service.js";
import { PrismaService } from "../prisma.service.js";

describe("RosterService", () => {
  let service: RosterService;
  let prisma: PrismaService;

  const mockPrisma = {
    team: {
      findUnique: vi.fn(),
    },
    teamMember: {
      createMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        RosterService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<RosterService>(RosterService);
    prisma = module.get<PrismaService>(PrismaService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("AddRoaster", () => {
    const teamId = 1;
    const validText = [
      "Иванов И.И.",
      "Петров П.П.",
      "Сидоров С.С.",
      "Кузнецов К.К.",
    ].join("\n");

    const mockTeam = {
      id: teamId,
      members: [],
      tournament: { status: "IN_PROGRESS" },
    };

    it("should throw BadRequestException if teamId is not provided", async () => {
      await expect(service.AddRoaster(0, validText)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.AddRoaster(0, validText)).rejects.toThrow(
        "ID команды не передан"
      );
    });

    it("should throw BadRequestException if team is not found", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.AddRoaster(teamId, validText)).rejects.toThrow(
        "Команда не найдена"
      );
    });

    it("should throw BadRequestException if team already has members", async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        ...mockTeam,
        members: [{ id: 1, playerName: "Иванов И.И." }],
      });

      await expect(service.AddRoaster(teamId, validText)).rejects.toThrow(
        "Заявка была уже заполнена"
      );
    });

    it("should throw BadRequestException if tournament is FINISHED", async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        ...mockTeam,
        tournament: { status: "FINISHED" },
      });

      await expect(service.AddRoaster(teamId, validText)).rejects.toThrow(
        "Турнир завершен"
      );
    });

    it("should throw BadRequestException if less than 4 players", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const shortText = "Иванов И.И.\nПетров П.П.\nСидоров С.С.";

      await expect(service.AddRoaster(teamId, shortText)).rejects.toThrow(
        "Минимальное число игроков в ростере: 4"
      );
    });

    it("should throw BadRequestException if more than 16 players", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const longText = Array.from({ length: 17 }, (_, i) => `Игрок${i} И.И.`).join("\n");

      await expect(service.AddRoaster(teamId, longText)).rejects.toThrow(
        "Максимальное число игроков в ростере: 16"
      );
    });

    it("should throw BadRequestException for invalid name format (no initials)", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const invalidText = "Иванов\nПетров П.П.\nСидоров С.С.\nКузнецов К.К.";

      await expect(service.AddRoaster(teamId, invalidText)).rejects.toThrow(
        /Неверный формат/
      );
    });

    it("should throw BadRequestException for invalid surname (not Cyrillic)", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const invalidText = "Smith J.J.\nПетров П.П.\nСидоров С.С.\nКузнецов К.К.";

      await expect(service.AddRoaster(teamId, invalidText)).rejects.toThrow(
        /Неверная фамилия/
      );
    });

    it("should throw BadRequestException for invalid initials", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const invalidText = "Иванов Иван\nПетров П.П.\nСидоров С.С.\nКузнецов К.К.";

      await expect(service.AddRoaster(teamId, invalidText)).rejects.toThrow(
        /Неверные инициалы/
      );
    });

    it("should throw BadRequestException for duplicate players", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      const duplicateText = [
        "Иванов И.И.",
        "Петров П.П.",
        "Сидоров С.С.",
        "Иванов И.И.",
      ].join("\n");

      await expect(service.AddRoaster(teamId, duplicateText)).rejects.toThrow(
        "В ростере есть дублирующиеся игроки"
      );
    });

    it("should successfully create roster with valid data", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      mockPrisma.teamMember.createMany.mockResolvedValue({ count: 4 });

      const result = await service.AddRoaster(teamId, validText);

      expect(mockPrisma.teamMember.createMany).toHaveBeenCalledWith({
        data: [
          { teamId, playerName: "Иванов И.И." },
          { teamId, playerName: "Петров П.П." },
          { teamId, playerName: "Сидоров С.С." },
          { teamId, playerName: "Кузнецов К.К." },
        ],
      });
      expect(result).toEqual({ message: "Ростер успешно добавлен" });
    });

    it("should handle text with extra whitespace and empty lines", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      mockPrisma.teamMember.createMany.mockResolvedValue({ count: 4 });

      const textWithSpaces = [
        "  Иванов И.И.  ",
        "",
        "   ",
        "Петров П.П.",
        "Сидоров С.С.",
        "Кузнецов К.К.",
      ].join("\n");

      await service.AddRoaster(teamId, textWithSpaces);

      expect(mockPrisma.teamMember.createMany).toHaveBeenCalledWith({
        data: [
          { teamId, playerName: "Иванов И.И." },
          { teamId, playerName: "Петров П.П." },
          { teamId, playerName: "Сидоров С.С." },
          { teamId, playerName: "Кузнецов К.К." },
        ],
      });
    });
  });

  describe("deleteMember", () => {
    it("should throw BadRequestException if member not found", async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue(null);

      await expect(service.deleteMember(999)).rejects.toThrow(
        BadRequestException
      );
      await expect(service.deleteMember(999)).rejects.toThrow(
        "Игрок не найден"
      );
    });

    it("should successfully delete existing member", async () => {
      const memberId = 1;
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        id: memberId,
        playerName: "Иванов И.И.",
        team: { id: 1 },
      });
      mockPrisma.teamMember.delete.mockResolvedValue({ id: memberId });

      const result = await service.deleteMember(memberId);

      expect(mockPrisma.teamMember.delete).toHaveBeenCalledWith({
        where: { id: memberId },
      });
      expect(result).toEqual({ message: "Игрок успешно удален" });
    });
  });

  describe("addPlayer", () => {
    const teamId = 1;
    const validPlayerName = "Петров А.А.";

    const mockTeam = {
      id: teamId,
      members: [],
      tournament: { status: "ACTIVE" },
    };

    it("should throw BadRequestException if teamId is not provided", async () => {
      await expect(service.addPlayer(0, validPlayerName)).rejects.toThrow(
        "ID команды не передан"
      );
    });

    it("should throw BadRequestException if team is not found", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(null);

      await expect(service.addPlayer(teamId, validPlayerName)).rejects.toThrow(
        "Команда не найдена"
      );
    });

    it("should throw BadRequestException if tournament is FINISHED", async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        ...mockTeam,
        tournament: { status: "FINISHED" },
      });

      await expect(service.addPlayer(teamId, validPlayerName)).rejects.toThrow(
        "Турнир завершен, добавление игроков запрещено"
      );
    });

    it("should throw BadRequestException for invalid name format", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);

      await expect(
        service.addPlayer(teamId, "invalid name")
      ).rejects.toThrow(/Неверный формат имени/);

      await expect(
        service.addPlayer(teamId, "petrov a.a.")
      ).rejects.toThrow(/Неверный формат имени/);

      await expect(
        service.addPlayer(teamId, "Петров")
      ).rejects.toThrow(/Неверный формат имени/);
    });

    it("should throw BadRequestException if player already exists in team", async () => {
      mockPrisma.team.findUnique.mockResolvedValue({
        ...mockTeam,
        members: [{ id: 1, playerName: "Петров А.А." }],
      });

      await expect(
        service.addPlayer(teamId, validPlayerName)
      ).rejects.toThrow("Этот игрок уже есть в составе команды");
    });

    it("should successfully add player with valid data", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      mockPrisma.teamMember.create.mockResolvedValue({
        id: 1,
        teamId,
        playerName: validPlayerName,
      });

      const result = await service.addPlayer(teamId, validPlayerName);

      expect(mockPrisma.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId,
          playerName: validPlayerName,
        },
      });
      expect(result).toEqual({ message: "Игрок успешно добавлен" });
    });

    it("should trim whitespace from player name", async () => {
      mockPrisma.team.findUnique.mockResolvedValue(mockTeam);
      mockPrisma.teamMember.create.mockResolvedValue({
        id: 1,
        teamId,
        playerName: validPlayerName,
      });

      await service.addPlayer(teamId, "  Петров А.А.  ");

      expect(mockPrisma.teamMember.create).toHaveBeenCalledWith({
        data: {
          teamId,
          playerName: validPlayerName,
        },
      });
    });
  });
});