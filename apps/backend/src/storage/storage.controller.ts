import {
  Controller,
  Post,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Get,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { StorageService } from './storage.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('storage')
@Controller('storage')
@ApiBearerAuth()
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post(':bucket/:path(*)')
  @ApiOperation({ summary: 'Upload a file to storage' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @Param('bucket') bucket: string,
    @Param('path') path: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|webm)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.storageService.uploadFile(bucket, path, file.buffer, file.mimetype);
  }

  @Delete(':bucket/:path(*)')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Delete a file from storage' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  deleteFile(@Param('bucket') bucket: string, @Param('path') path: string) {
    return this.storageService.deleteFile(bucket, path);
  }

  @Get('signed/:bucket/:path(*)')
  @ApiOperation({ summary: 'Get a signed URL for a file' })
  @ApiResponse({ status: 200, description: 'Signed URL generated successfully' })
  getSignedUrl(@Param('bucket') bucket: string, @Param('path') path: string) {
    return this.storageService.getSignedUrl(bucket, path);
  }

  @Get('public/:bucket/:path(*)')
  @ApiOperation({ summary: 'Get a public URL for a file' })
  @ApiResponse({ status: 200, description: 'Public URL generated successfully' })
  getPublicUrl(@Param('bucket') bucket: string, @Param('path') path: string) {
    return this.storageService.getPublicUrl(bucket, path);
  }
}