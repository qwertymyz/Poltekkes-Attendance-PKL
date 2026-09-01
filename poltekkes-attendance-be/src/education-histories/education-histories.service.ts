import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEducationHistoryDto } from './dto/create-education-history.dto';

@Injectable()
export class EducationHistoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEducationHistoryDto) {
    const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
    if (!student) throw new NotFoundException('Student tidak ditemukan');

    const education = await this.prisma.educationHistory.create({
      data: {
        studentId: dto.studentId,
        level: dto.level,
        institutionName: dto.institutionName,
        major: dto.major,
        graduationYear: dto.graduationYear ? Number(dto.graduationYear) : null,
        gpaScore: dto.gpaScore ? Number(dto.gpaScore) : null,
        city: dto.city,
      },
    });

    return {
      success: true,
      message: 'Riwayat pendidikan berhasil ditambahkan',
      data: education,
    };
  }

  async findByStudent(studentId: string) {
    const data = await this.prisma.educationHistory.findMany({
      where: { studentId },
      orderBy: { graduationYear: 'desc' },
    });

    return {
      success: true,
      data,
    };
  }

  async remove(id: string) {
    const existing = await this.prisma.educationHistory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Data riwayat pendidikan tidak ditemukan');

    await this.prisma.educationHistory.delete({ where: { id } });

    return {
      success: true,
      message: 'Riwayat pendidikan berhasil dihapus',
    };
  }
}
