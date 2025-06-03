import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'src/file/adapters/database/entities/main/files.entity';

class UploadFiles {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;

  @ApiProperty({ type: 'string', enum: Type })
  type!: string;
}

export { UploadFiles };
