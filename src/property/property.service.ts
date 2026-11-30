
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Property as PropertyEntity } from './property.entity.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { PropertyQueryDto } from './dto/property-query.dto.js';

import { User } from '../user/user.entity.js';

@Injectable()
export class PropertyService {
  constructor(
    @InjectRepository(PropertyEntity)
    private readonly propertyRepository: Repository<PropertyEntity>,
  ) {}

  // GET /properties
  async getAllProperties(query: PropertyQueryDto) {
    const {
      city,
      locality,
      bedrooms,
      minRent,
      maxRent,
      type,
      sortBy,
      order,
      page = 1,
      limit = 10,
    } = query;

    const queryBuilder = this.propertyRepository
      .createQueryBuilder('property');

    // Filtering
    if (city) {
      queryBuilder.andWhere(
        'LOWER(property.city) = LOWER(:city)',
        { city },
      );
    }

    if (locality) {
      queryBuilder.andWhere(
        'LOWER(property.locality) LIKE LOWER(:locality)',
        { locality: `%${locality}%` },
      );
    }

    if (bedrooms !== undefined) {
      queryBuilder.andWhere(
        'property.bedrooms = :bedrooms',
        { bedrooms },
      );
    }

    if (minRent !== undefined) {
      queryBuilder.andWhere(
        'property.rent >= :minRent',
        { minRent },
      );
    }

    if (maxRent !== undefined) {
      queryBuilder.andWhere(
        'property.rent <= :maxRent',
        { maxRent },
      );
    }

    if (type) {
      queryBuilder.andWhere(
        'LOWER(property.type) = LOWER(:type)',
        { type },
      );
    }

    // Sorting
    if (sortBy === 'rent') {
      const sortOrder =
        order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

      queryBuilder.orderBy('property.rent', sortOrder);
    }

    // Pagination
    const currentPage = Number(page);
    const pageSize = Number(limit);
    const skip = (currentPage - 1) * pageSize;

    queryBuilder.skip(skip).take(pageSize);

    const [data, total] =
      await queryBuilder.getManyAndCount();

    return {
      data,
      pagination: {
        page: currentPage,
        limit: pageSize,
        total,
      },
    };
  }

  // GET /properties/:id
  async getProperty(id: string) {
    const property = await this.propertyRepository.findOneBy({
      id,
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  // POST /properties
  async addProperty(
    data: CreatePropertyDto,
    userId: string,
  ) {
    const property = this.propertyRepository.create({
      ...data,
      owner: { id: userId } as User,
    });

    return this.propertyRepository.save(property);
  }

  // PATCH /properties/:id
  async updateProperty(
    id: string,
    body: UpdatePropertyDto,
    userId: string,
) {
    // Step 1: Find property along with its owner
    const property = await this.propertyRepository.findOne({
        where: { id },
        relations: { owner: true },
    });

    // Step 2: Check whether property exists
    if (!property) {
        throw new NotFoundException('Property not found');
    }

    // Step 3: Verify property ownership
    if (property.owner?.id !== userId) {
        throw new ForbiddenException(
            'You are not allowed to update this property',
        );
    }

    // Step 4: Prepare only allowed fields for update
    const updates: Partial<PropertyEntity> = {};

    if (body.name !== undefined) {
        updates.name = body.name;
    }

    if (body.type !== undefined) {
        updates.type = body.type;
    }

    if (body.bedrooms !== undefined) {
        updates.bedrooms = body.bedrooms;
    }

    if (body.city !== undefined) {
        updates.city = body.city;
    }

    if (body.locality !== undefined) {
        updates.locality = body.locality;
    }

    if (body.rent !== undefined) {
        updates.rent = body.rent;
    }

    if (body.available !== undefined) {
        updates.available = body.available;
    }

    // Step 5: Apply updates and save to database
    Object.assign(property, updates);

    return this.propertyRepository.save(property);
}


  // DELETE /properties/:id
  async deleteProperty(
    id: string,
    userId: string,
  ): Promise<void> {
    const property = await this.propertyRepository.findOne({
      where: { id },
      relations: { owner: true },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.owner?.id !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this property',
      );
    }

    await this.propertyRepository.delete(id);
  }
}
