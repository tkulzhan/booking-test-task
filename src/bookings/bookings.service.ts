import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { Event } from '../events/entities/event.entity';
import { ReserveDto } from './dto/reserve.dto';

@Injectable()
export class BookingsService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Booking)
    private readonly bookingsRepo: Repository<Booking>,

    @InjectRepository(Event)
    private readonly eventsRepo: Repository<Event>,
  ) {}

  async reserve(dto: ReserveDto): Promise<Booking> {
    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const event = await manager.findOne(Event, {
        where: { id: dto.event_id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!event) {
        throw new NotFoundException('Event not found');
      }

      const count = await manager.count(Booking, {
        where: { event_id: dto.event_id },
      });
      if (count >= event.total_seats) {
        throw new ConflictException('No seats available for this event');
      }

      const booking = manager.create(Booking, {
        event_id: dto.event_id,
        user_id: dto.user_id,
        created_at: new Date(),
      });

      try {
        return await manager.save(booking);
      } catch (err: any) {
        if (err.code === '23505') {
          throw new ConflictException(
            'User already has a booking for this event',
          );
        }
        throw err;
      }
    });
  }
}
