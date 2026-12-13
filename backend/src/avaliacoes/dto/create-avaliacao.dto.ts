import {
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateAvaliacaoDto {
  @IsMongoId({ message: 'livroId precisa ser um ID válido do MongoDB' })
  livroId: string;

  @IsString()
  @IsNotEmpty({ message: 'O nome do autor é obrigatório' })
  autor: string;

  @IsInt({ message: 'A nota deve ser um número inteiro' })
  @Min(1, { message: 'A nota mínima é 1' })
  @Max(5, { message: 'A nota máxima é 5' })
  nota: number;

  @IsString()
  @IsNotEmpty({ message: 'O comentário não pode ficar vazio' })
  @MaxLength(500, { message: 'O comentário pode ter no máximo 500 caracteres' })
  comentario: string;
}