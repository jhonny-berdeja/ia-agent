
import {
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EnvVariables {

  //DATABASE
  @IsString()
  @IsNotEmpty({ message: 'DATABASE_URL is required' })
  @Matches(/^postgresql(\+psycopg2)?:\/\//, {
    message:
      'DATABASE_URL must start with postgresql:// or postgresql+psycopg2://',
  })
  DATABASE_URL!: string;

  //OPENAI
  @IsString()
  @IsNotEmpty({ message: 'OPENAI_API_KEY is required' })
  OPENAI_API_KEY!: string;

  @IsString()
  @IsNotEmpty({ message: 'OPENAI_MODEL is required' })
  OPENAI_MODEL!: string;

}
