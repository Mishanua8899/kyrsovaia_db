import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'Никнейм должен быть строкой' })
  @Length(3, 20, { message: 'Длина никнейма должна быть от 3 до 20 символов' })
  nickname: string;

  @IsEmail({}, { message: 'Некорректный формат email' })
  email: string;

  @IsNotEmpty({ message: 'Пароль обязателен для заполнения' })
  @Length(6, 100, { message: 'Пароль должен быть не менее 6 символов' })
  password: string;
}