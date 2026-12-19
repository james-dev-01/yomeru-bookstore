import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  nome: string;

  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'A senha deve ter no mínimo 8 caracteres' })
  @MaxLength(64, { message: 'A senha deve ter no máximo 64 caracteres' })
  @Matches(/[A-Z]/, { message: 'A senha deve ter pelo menos 1 letra maiúscula' })
  @Matches(/[a-z]/, { message: 'A senha deve ter pelo menos 1 letra minúscula' })
  @Matches(/[0-9]/, { message: 'A senha deve ter pelo menos 1 número' })
  @Matches(/[^A-Za-z0-9]/, {
    message: 'A senha deve ter pelo menos 1 caractere especial (ex: !@#$%)',
  })
  senha: string;
}