import { Test } from "@nestjs/testing";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";
import { CreateUserDto } from "./users.dto.js";

describe("UsersController", () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService = {
    create: vi.fn(),
    findById: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create (POST /users/create)", () => {
    it("should call UsersService.create with correct DTO and return token", async () => {
      const dto: CreateUserDto = {
        email: "test@example.com",
        password: "password123",
        nickname: "testuser",
      };
      const mockResponse = { access_token: "mock-jwt-token" };

      mockUsersService.create.mockResolvedValue(mockResponse);

      const result = await controller.create(dto);

      expect(mockUsersService.create).toHaveBeenCalledTimes(1);
      expect(mockUsersService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockResponse);
    });

    it("should propagate ConflictException if user already exists", async () => {
      const dto: CreateUserDto = {
        email: "existing@example.com",
        password: "password123",
        nickname: "testuser",
      };

      mockUsersService.create.mockRejectedValue(
        new Error("Пользователь с таким email уже существует")
      );

      await expect(controller.create(dto)).rejects.toThrow(
        "Пользователь с таким email уже существует"
      );
    });
  });

  describe("getById (GET /users?id=...)", () => {
    it("should call UsersService.findById with correct id and return user", async () => {
      const userId = 1;
      const mockUser = {
        id: userId,
        email: "test@example.com",
        nickname: "testuser",
        role: "user",
      };

      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await controller.getById(userId);

      expect(mockUsersService.findById).toHaveBeenCalledTimes(1);
      expect(mockUsersService.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it("should return null if user not found", async () => {
      const userId = 999;

      mockUsersService.findById.mockResolvedValue(null);

      const result = await controller.getById(userId);

      expect(mockUsersService.findById).toHaveBeenCalledWith(userId);
      expect(result).toBeNull();
    });
  });
});