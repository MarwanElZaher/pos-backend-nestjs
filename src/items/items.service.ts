import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Item } from './item.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
  ) {}

  findAll(): Promise<Item[]> {
    return this.itemRepository.find();
  }

  findOne(id: string): Promise<Item> {
    return this.itemRepository.findOneBy({ id });
  }

  create(item: Item): Promise<Item> {
    return this.itemRepository.save(item);
  }

  async update(id: string, item: Item): Promise<Item> {
    await this.itemRepository.update(id, item);
    return this.itemRepository.findOneBy({ id });
  }

  async delete(id: number): Promise<void> {
    await this.itemRepository.delete(id);
  }
}
