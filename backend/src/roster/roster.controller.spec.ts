import { Test } from "@nestjs/testing";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { RosterController } from "./roster.controller.js";
import { RosterService } from "./roster.service.js";

describe("RosterController", () => {
  let controller: RosterController;
  let service: RosterService;

  const mockRosterService = {
    AddRoaster: vi.fn(),
    addPlayer: vi.fn(),
    deleteMember: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [RosterController],
      providers: [
        {
          provide: RosterService,
          useValue: mockRosterService,
        },
      ],
    }).compile();

    controller = module.get<RosterController>(RosterController);
    service = module.get<RosterService>(RosterService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("fillRoaster (POST /roster/fill)", () => {
    it("should call RosterService.AddRoaster with correct arguments and return result", async () => {
      const body = { teamId: 1, text: "Иванов И.И.\nПетров П.П." };
      const mockResponse = { message: "Ростер успешно добавлен" };

      mockRosterService.AddRoaster.mockResolvedValue(mockResponse);

      const result = await controller.fillRoaster(body);

      expect(mockRosterService.AddRoaster).toHaveBeenCalledTimes(1);
      expect(mockRosterService.AddRoaster).toHaveBeenCalledWith(
        body.teamId,
        body.text
      );
      expect(result).toEqual(mockResponse);
    });

    it("should propagate BadRequestException from service", async () => {
      const body = { teamId: 1, text: "invalid" };

      mockRosterService.AddRoaster.mockRejectedValue(
        new Error("Минимальное число игроков в ростере: 4")
      );

      await expect(controller.fillRoaster(body)).rejects.toThrow(
        "Минимальное число игроков в ростере: 4"
      );
    });
  });

  describe("addPlayer (POST /roster/add)", () => {
    it("should call RosterService.addPlayer with correct arguments and return result", async () => {
      const body = { teamId: 1, playerName: "Петров А.А." };
      const mockResponse = { message: "Игрок успешно добавлен" };

      mockRosterService.addPlayer.mockResolvedValue(mockResponse);

      const result = await controller.addPlayer(body);

      expect(mockRosterService.addPlayer).toHaveBeenCalledTimes(1);
      expect(mockRosterService.addPlayer).toHaveBeenCalledWith(
        body.teamId,
        body.playerName
      );
      expect(result).toEqual(mockResponse);
    });

    it("should propagate BadRequestException from service", async () => {
      const body = { teamId: 1, playerName: "invalid name" };

      mockRosterService.addPlayer.mockRejectedValue(
        new Error("Неверный формат имени")
      );

      await expect(controller.addPlayer(body)).rejects.toThrow(
        "Неверный формат имени"
      );
    });
  });

  describe("deleteMember (DELETE /roster/delete/:id)", () => {
    it("should call RosterService.deleteMember with correct id and return result", async () => {
      const memberId = 42;
      const mockResponse = { message: "Игрок успешно удален" };

      mockRosterService.deleteMember.mockResolvedValue(mockResponse);

      const result = await controller.deleteMember(memberId);

      expect(mockRosterService.deleteMember).toHaveBeenCalledTimes(1);
      expect(mockRosterService.deleteMember).toHaveBeenCalledWith(memberId);
      expect(result).toEqual(mockResponse);
    });

    it("should propagate BadRequestException when member not found", async () => {
      const memberId = 999;

      mockRosterService.deleteMember.mockRejectedValue(
        new Error("Игрок не найден")
      );

      await expect(controller.deleteMember(memberId)).rejects.toThrow(
        "Игрок не найден"
      );
    });
  });
});