import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  HttpException,
  Inject,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { UploadFiles } from './dto/files.request';
import { FileInterceptor, File } from '@nest-lab/fastify-multer';
import { uploadFilesSchema } from './dto/files.zod';
import { FileService, IFileService } from 'src/file/domain/files.service';
import { FileRes } from './dto/files.response';
import { FileApiV1Mapper } from './files.mapper';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Files')
@Controller({ version: '1', path: 'files' })
export class FilesV1Controller {
  constructor(
    @Inject(FileService)
    private service: IFileService,
    @Inject(FileApiV1Mapper)
    private mapper: FileApiV1Mapper,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    type: UploadFiles,
  })
  async UploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 500000000 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|mp4|pdf)$/ }),
        ],
      }),
    )
    file: File,
    @Body() body: UploadFiles,
  ): Promise<FileRes> {
    const parsedBody = uploadFilesSchema.safeParse({
      file,
      type: body.type,
    });

    if (!parsedBody.success) {
      throw new HttpException(
        `Model Validation Failed ${parsedBody.error}`,
        400,
      );
    }

    const res = await this.service.create(file, body.type);

    const response = this.mapper.toRes(res);

    return response;
  }

  @Get(':id')
  async GetFile(@Param('id') id: string): Promise<FileRes> {
    const res = await this.service.get(id);

    return this.mapper.toRes(res);
  }
}
