import { Module } from '@nestjs/common';
import { EducationHistoriesService } from './education-histories.service';
import { EducationHistoriesController } from './education-histories.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [EducationHistoriesController],
  providers: [EducationHistoriesService, PrismaService],
  exports: [EducationHistoriesService],
})
export class EducationHistoriesModule {}
