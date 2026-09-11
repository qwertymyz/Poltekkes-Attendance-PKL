import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EducationHistoriesService } from './education-histories.service';
import { CreateEducationHistoryDto } from './dto/create-education-history.dto';
import { RoleGuard, Roles } from '../helper/roles-guard';

@Controller('education-histories')
export class EducationHistoriesController {
  constructor(
    private readonly educationHistoriesService: EducationHistoriesService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles('ADMIN', 'STUDENT')
  create(@Body() dto: CreateEducationHistoryDto) {
    return this.educationHistoriesService.create(dto);
  }

  @Get('student/:studentId')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles('ADMIN', 'STUDENT')
  findByStudent(@Param('studentId') studentId: string) {
    return this.educationHistoriesService.findByStudent(studentId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Roles('ADMIN', 'STUDENT')
  remove(@Param('id') id: string) {
    return this.educationHistoriesService.remove(id);
  }
}
