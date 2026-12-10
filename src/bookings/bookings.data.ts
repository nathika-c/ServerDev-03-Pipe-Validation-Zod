export type Booking = {
  id: number;
  room: string;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}
 export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'สมหมาย สายหมอบ', date: '2026-06-01', startHour: 9, hours: 2 },
  { id: 2, room: 'R301', bookedBy: 'สมชาย ขายเค้ก', date: '2026-06-02', startHour: 14, hours: 3 },
  { id: 3, room: 'R301', bookedBy: 'สมปอง อองตวน', date: '2026-07-03', startHour: 10, hours: 1 },
  { id: 4, room: 'R302', bookedBy: 'สมดุ๋ย กุ่ยช่าย', date: '2026-07-04', startHour: 13, hours: 2 },
  { id: 5, room: 'R302', bookedBy: 'สมป๋อง ดองทะเล', date: '2026-08-05', startHour: 11, hours: 4 },
  { id: 6, room: 'R401', bookedBy: 'สมหญิง ซิ่งจัด', date: '2026-08-06', startHour: 15, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'สมรัตน์ รันผ่าน', date: '2026-09-07', startHour: 9, hours: 3 },
  { id: 8, room: 'R401', bookedBy: 'สมพร ดอนเมือง', date: '2026-09-08', startHour: 14, hours: 1 },
  { id: 9, room: 'R402', bookedBy: 'สมศรี แก้วมณี', date: '2026-10-09', startHour: 10, hours: 2 },
  { id: 10, room: 'R402', bookedBy: 'สมคิด สินเชื่อ', date: '2026-10-10', startHour: 13, hours: 3 },
 ];