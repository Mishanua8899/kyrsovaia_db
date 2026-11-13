import { Test, TestingModule } from "@nestjs/testing";
import { UnauthorizedException } from "@nestjs/common";
import { vi, describe, it, expect, beforeEach } from "vitest";

import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { AuthGuard } from "./auth.guard.js";
import { SignInDto } from "./auth.dto.js";

describe("AuthController", () => {
    let controller: AuthController;
    let service: AuthService;

    const mockAuthService = {
        signIn: vi.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: AuthService,
                    useValue: mockAuthService,
                },
            ],
        })
            .overrideGuard(AuthGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<AuthController>(AuthController);
        service = module.get<AuthService>(AuthService);

        // Сбрасываем историю вызовов моков перед каждым тестом
        vi.clearAllMocks();
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    describe("signIn (POST /auth/login)", () => {
        it("should call AuthService.signIn with correct credentials and return token", async () => {
            const signInDto: SignInDto = { email: "test@example.com", password: "password123" };
            const mockResponse = { access_token: "mock-jwt-token" };

            mockAuthService.signIn.mockResolvedValue(mockResponse);

            const result = await controller.signIn(signInDto);

            expect(mockAuthService.signIn).toHaveBeenCalledTimes(1);
            expect(mockAuthService.signIn).toHaveBeenCalledWith(
                signInDto.email,
                signInDto.password
            );

            expect(result).toEqual(mockResponse);
        });

        it("should throw UnauthorizedException if AuthService.signIn fails", async () => {
            const signInDto: SignInDto = { email: "test@example.com", password: "wrong" };

            mockAuthService.signIn.mockRejectedValue(
                new UnauthorizedException("Неверный email или пароль")
            );

            await expect(controller.signIn(signInDto)).rejects.toThrow(
                UnauthorizedException
            );
        });
    });

    describe("getProfile (GET /auth/profile)", () => {
        it("should return user payload from the request object", () => {
            const mockUser = { userId: 1, nickname: "testuser", role: "SUPER_ADMIN" };
            const mockRequest = { user: mockUser } as any;

            const result = controller.getProfile(mockRequest);

            expect(result).toEqual(mockUser);
            expect(result).toHaveProperty("userId", 1);
            expect(result).toHaveProperty("role", "SUPER_ADMIN");
        });
    });
});