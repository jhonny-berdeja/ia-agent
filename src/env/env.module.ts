import { Global, Module } from '@nestjs/common';
import { validateOrReject } from 'class-validator';
import { EnvVariables } from './env.variables';

@Global()
@Module({
  providers: [
    {
      provide: EnvVariables,
      useFactory: async () => {
        const env = Object.assign(new EnvVariables(), process.env);
        await validateOrReject(env);
        return env;
      },
    },
  ],
  exports: [EnvVariables],
})
export class EnvModule {}
