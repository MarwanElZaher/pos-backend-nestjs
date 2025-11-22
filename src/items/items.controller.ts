import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ItemsService } from './items.service';
import { Item } from './item.entity';

interface MenuItem {
  name: string;
  price: number;
  image: string;
}

interface CategoryResponse {
  image: string;
  items: MenuItem[];
}

type Response = Record<string, CategoryResponse>;

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) { }

  @Get()
  async findAll(): Promise<Response> {
    try {
      const items = await this.itemsService.findAll();
      const response: Response = {};

      for (const item of items) {
        // Initialize the category in response if it doesn't exist
        if (!response[item.category]) {
          response[item.category] = { image: item.image_path, items: [] };
        }

        // Now, it's safe to access and update the category
        response[item.category].image = item.image_path;
        response[item.category].items.push({
          name: item.name,
          price: item.price,
          image: item.image_path,
        });
      }

      return response;
    } catch (error) {
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Item> {
    try {
      return this.itemsService.findOne(id);
    } catch (error) {
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post()
  async create(@Body() item: Item): Promise<Item> {
    try {
      return await this.itemsService.create(item);
    } catch (error) {
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() item: Item): Promise<Item> {
    try {
      return await this.itemsService.update(id, item);
    } catch (error) {
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    try {
      return await this.itemsService.delete(id);
    } catch (error) {
      throw new HttpException(
        {
          error: error.message || error,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
