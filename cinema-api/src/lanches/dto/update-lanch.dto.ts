import { PartialType } from '@nestjs/swagger';
import { CreateLancheDto } from './create-lanch.dto';

export class UpdateLancheDto extends PartialType(CreateLancheDto) {}
