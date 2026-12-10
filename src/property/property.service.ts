
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { Property as PropertyEntity } from './property.entity.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { PropertyQueryDto } from './dto/property-query.dto.js';
import { PropertyRepository } from './property.repository.js';

@Injectable()
export class PropertyService {
  constructor(
    private readonly propertyRepository: PropertyRepository,
  ) {}

  // GET /properties
  async getAllProperties(query: PropertyQueryDto) {
    return this.propertyRepository.findAll(query);
  }

  // GET /properties/:id
  async getProperty(id: string) {
    const property = await this.propertyRepository.findById(id);

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  // POST /properties
  async addProperty(data: CreatePropertyDto, userId: string) {
    return this.propertyRepository.createProperty(data, userId);
  }

  // PATCH /properties/:id
  async updateProperty(
    id: string,
    body: UpdatePropertyDto,
    userId: string,
  ) {
    const property =
      await this.propertyRepository.findByIdWithOwner(id);

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.owner?.id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to update this property',
      );
    }

    const updates: Partial<PropertyEntity> = {};

    if (body.name !== undefined) updates.name = body.name;
    if (body.type !== undefined) updates.type = body.type;
    if (body.bedrooms !== undefined) updates.bedrooms = body.bedrooms;
    if (body.city !== undefined) updates.city = body.city;
    if (body.locality !== undefined) updates.locality = body.locality;
    if (body.rent !== undefined) updates.rent = body.rent;
    if (body.available !== undefined) updates.available = body.available;

    Object.assign(property, updates);

    return this.propertyRepository.save(property);
  }

  // DELETE /properties/:id
  async deleteProperty(
    id: string,
    userId: string,
  ): Promise<void> {
    const property =
      await this.propertyRepository.findByIdWithOwner(id);

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.owner?.id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this property',
      );
    }

    await this.propertyRepository.deleteById(id);
  }
}
