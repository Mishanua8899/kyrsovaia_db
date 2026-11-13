import { Test } from "@nestjs/testing";
import { ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { UsersService } from "./users.service.js";
import { PrismaService } from "../prisma.service.js";

// Мокаем bcrypt
vi.mock("bcrypt", () => ({
  hash: vi.fn(),
}));

import * as bcrypt from "bcrypt";

describe("UsersService", () => {
  let service: UsersService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const mockPrisma = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    const dto = {
      email: "test@example.com",
      password: "password123",
      nickname: "testuser",
    };

    const mockCreatedUser = {
      id: 1,
      email: dto.email,
      nickname: dto.nickname,
      role: "ORGANIZER",
    };

    it("should create user and return access_token when email is unique", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null); 
      (bcrypt.hash as any).mockResolvedValue("hashed_password");
      mockPrisma.user.create.mockResolvedValue(mockCreatedUser);
      mockJwtService.signAsync.mockResolvedValue("mock-jwt-token");

      const result = await service.create(dto);

      // Assert
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: dto.email },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 10);
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: {
          nickname: dto.nickname,
          email: dto.email,
          passwordHash: "hashed_password",
        },
      });
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({
        userId: mockCreatedUser.id,
        nickname: mockCreatedUser.nickname,
        role: mockCreatedUser.role,
      });
      expect(result).toEqual({ access_token: "mock-jwt-token" });
    });

    it("should throw ConflictException if user with email already exists", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: dto.email,
      });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      await expect(service.create(dto)).rejects.toThrow(
        "Пользователь с таким email уже существует"
      );

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe("findOne", () => {
    it("should return user when email exists", async () => {
      const email = "test@example.com";
      const mockUser = {
        id: 1,
        email,
        nickname: "testuser",
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOne(email);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
      expect(result).toEqual(mockUser);
    });

    it("should return null when user not found", async () => {
      const email = "nonexistent@example.com";

      mockPrisma.user.findUnique.mockResolvedValue(null);

      const result = await service.findOne(email);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
      expect(result).toBeNull();
    });
  });

  describe("findById", () => {
    it("should return user when id exists", async () => {
      const id = 1;
      const mockUser = {
        id,
        email: "test@example.com",
        nickname: "testuser",
      };

      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findById(id);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(result).toEqual(mockUser);
    });

    it("should return null when user not found", async () => {
      const id = 999;

      mockPrisma.user.findUnique.mockResolvedValue(null);

      const result = await service.findById(id);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(result).toBeNull();
    });
  });
});