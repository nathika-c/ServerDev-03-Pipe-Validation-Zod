export type Equipment = {
  id: number; name: string; type: string;
  status: string; pricePerDay: number; year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS R50', type: 'camera', status: 'available', pricePerDay: 300, year: 2566 },
  { id: 2, name: 'Canon EOS 90D', type: 'camera', status: 'repair', pricePerDay: 380, year: 2561 },
  { id: 3, name: 'Sony A7 III', type: 'camera', status: 'borrowed', pricePerDay: 450, year: 2565 },
  { id: 4, name: 'Dell Latitude 5440', type: 'laptop', status: 'available', pricePerDay: 250, year: 2566 },
  { id: 5, name: 'MacBook Air M2', type: 'laptop', status: 'borrowed', pricePerDay: 400, year: 2565 },
  { id: 6, name: 'Lenovo ThinkPad T14', type: 'laptop', status: 'available', pricePerDay: 280, year: 2564 },
  { id: 7, name: 'Arduino Sensor Kit', type: 'sensor', status: 'available', pricePerDay: 80, year: 2563 },
  { id: 8, name: 'DHT22 Temperature Sensor', type: 'sensor', status: 'repair', pricePerDay: 40, year: 2562 },
  { id: 9, name: 'Epson EB-X06', type: 'projector', status: 'available', pricePerDay: 350, year: 2564 },
  { id: 10, name: 'BenQ MW550', type: 'projector', status: 'repair', pricePerDay: 320, year: 2560 },
];