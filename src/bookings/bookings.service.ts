import { Injectable, NotFoundException } from '@nestjs/common';
import { Booking, bookings } from './bookings.data.js';

// ที่เก็บข้อมูลการจอง
@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11; //ข้อมูลตั้งต้น1-10 ถัดไป คือ 11

  findAll(room: string | undefined, date: string | undefined, page: number, limit: number) {
    const filtered = this.items.filter(
      (b) =>
        (room === undefined || b.room === room) &&
        (date === undefined || b.date === date),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  //ค้นหาจากชื่อผู้จอง
  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((b) => b.bookedBy.toLowerCase().includes(k));
  }

  //ดึงรายการเดียวตาม id
  findOne(id: number): Booking {
    const item = this.items.find((b) => b.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return item;
  }

  //สร้างรายการจองใหม่ 
  // Omit<Booking, 'id'> = ข้อมูลที่รับเข้ามา "ไม่มี id" เพราะ id ระบบสร้างให้เอง
  create(input: Omit<Booking, 'id'>): Booking {
    const { room, bookedBy, date, startHour, hours } = input;
    const item: Booking = { id: this.nextId++, room, bookedBy, date, startHour, hours };
    this.items.push(item);
    return item;
  }
  
  //แก้ไขรายการจอง บางฟิลด์ได้ แต่ไม่แก้ไข id
  update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    const item = this.findOne(id);
    for (const key of ['room', 'bookedBy', 'date', 'startHour', 'hours'] as const) {
      if (changes[key] !== undefined) (item as any)[key] = changes[key];
    }
    return item;
  }

  //ลบรายการจอง
  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}