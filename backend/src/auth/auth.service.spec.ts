import { Test } from "@nestjs/testing";
import { UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { describe, it, expect, beforeEach, vi } from "vitest";

import { AuthService } from "./auth.service.js";
import { UsersService } from "../users/users.service.js";

vi.mock("bcrypt", () => ({
  compare: vi.fn(),
}));

import * as bcrypt from "bcrypt";

describe("AuthService", () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    findOne: vi.fn(),
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);

    vi.clearAllMocks();
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("signIn", () => {
    const email = "test@example.com";
    const password = "password123";
    const mockUser = {
      id: 1,
      email,
      nickname: "testuser",
      role: "ORGANIZER",
      passwordHash: "hashed_password",
    };

    it("should return access_token when credentials are valid", async () => {
      mockUsersService.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as any).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue("mock-jwt-token");

      const result = await service.signIn(email, password);

      expect(mockUsersService.findOne).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, mockUser.passwordHash);
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({
        userId: Number(mockUser.id),
        nickname: mockUser.nickname,
        role: mockUser.role,
      });
      expect(result).toEqual({ access_token: "mock-jwt-token" });
    });

    it("should throw UnauthorizedException if user is not found", async () => {
      mockUsersService.findOne.mockResolvedValue(null);

      await expect(service.signIn(email, password)).rejects.toThrow(
        UnauthorizedException
      );
      await expect(service.signIn(email, password)).rejects.toThrow(
        "Неверный email или пароль"
      );

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });

    it("should throw UnauthorizedException if password is incorrect", async () => {
      mockUsersService.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as any).mockResolvedValue(false);

      await expect(service.signIn(email, password)).rejects.toThrow(
        UnauthorizedException
      );
      await expect(service.signIn(email, password)).rejects.toThrow(
        "Неверный email или пароль"
      );

      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });
  });
});