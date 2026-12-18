import { Controller, Get, Body, Param, Res, StreamableFile } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { ApiOkResponse, ApiParam, ApiProduces } from '@nestjs/swagger';
import { AssetParams } from './dts/asset-param';
import type { Response } from 'express';

@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get(':id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    example: '22222222-2222-4222-8222-222222222222',
  })
  @ApiOkResponse({
    schema: {
      type: 'string',
      format: 'binary',
    },
  })
  @ApiProduces('image/jpeg', 'image/png')
  findOne(@Param() params: AssetParams, @Res({ passthrough: true }) res: Response): StreamableFile {
    const { mimeType, fileName, content } = this.assetsService.findOne(params.id);

    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': 'inline; filename="' + fileName + '"',
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      // An asset id always maps to the same image, so clients and proxies (e.g. MS Teams) may cache it for a year.
      // To force a refetch, change ASSET_VERSION (see product-dto.mapper.ts), which changes the image URLs.
      'Cache-Control': 'public, max-age=31536000, immutable',
    });

    return new StreamableFile(content, { type: mimeType });
  }
}
