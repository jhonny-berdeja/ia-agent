import { Global, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { EnvVariables } from '../env/env.variables';

@Global()
@Module({
  providers: [
    {
      provide: DataSource,
      useFactory: async (env: EnvVariables) => {
        const dataSource = new DataSource({
          type: 'postgres',
          url: env.DATABASE_URL,
          synchronize: false,
          logging: false,
        });
        return dataSource.initialize();
      },
      inject: [EnvVariables],
    },
  ],
  exports: [DataSource],
})
export class DatabaseModule {}
