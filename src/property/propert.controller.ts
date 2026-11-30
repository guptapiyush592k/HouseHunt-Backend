
import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
    Patch,
    Delete,
    HttpCode,
    HttpStatus,
    UseGuards,
    Req,
  } from '@nestjs/common';
  import { Request } from 'express';
  
  import { PropertyService } from './property.service.js';
  import { CreatePropertyDto } from './dto/create-property.dto.js';
  import { UpdatePropertyDto } from './dto/update-property.dto.js';
  import { PropertyQueryDto } from './dto/property-query.dto.js';
  
  import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
  
  interface AuthenticatedRequest extends Request {
    user: {
      sub: string;
      email: string;
    };
  }
  
  @Controller('properties')
  export class PropertyController {
    constructor(
      private readonly propertyService: PropertyService,
    ) {}
  
    // GET /properties
    @Get()
    getAllProperties(@Query() query: PropertyQueryDto) {
      return this.propertyService.getAllProperties(query);
    }
  
    // GET /properties/:id
    @Get(':id')
    getProperty(@Param('id') id: string) {
      return this.propertyService.getProperty(id);
    }
  
    // POST /properties
    @Post()
    @UseGuards(JwtAuthGuard)
    createProperty(
      @Body() body: CreatePropertyDto,
      @Req() request: AuthenticatedRequest,
    ) {
      return this.propertyService.addProperty(
        body,
        request.user.sub,
      );
    }
  
    // PATCH /properties/:id
    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    updateProperty(
      @Param('id') id: string,
      @Body() body: UpdatePropertyDto,
      @Req() request: AuthenticatedRequest,
    ) {
      return this.propertyService.updateProperty(
        id,
        body,
        request.user.sub,
      );
    }
  
    // DELETE /properties/:id
    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteProperty(
      @Param('id') id: string,
      @Req() request: AuthenticatedRequest,
    ) {
      return this.propertyService.deleteProperty(
        id,
        request.user.sub,
      );
    }
  }
  