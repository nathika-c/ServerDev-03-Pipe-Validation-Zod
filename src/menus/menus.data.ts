export type Menu = {
  id: number; name: string; shop: string;
  category: string; price: number; spicyLevel: number;
};

export const menus: Menu[] = [
    { id: 1, name: 'ข้าวราดกะเพราหมูสับ', shop: 'ครัวคุณอั๋น', category: 'rice', price: 50, spicyLevel: 3 },
    { id: 2, name: 'ข้าวราดคะน้าหมูกรอบ', shop: 'ครัวคุณอั๋น', category: 'rice', price: 50, spicyLevel: 3 },
    { id: 3, name: 'ข้าวน้ำพริกกะปิไข่เจียวชะอม', shop: 'ครัวคุณอั๋น', category: 'rice', price: 40, spicyLevel: 2 },
    { id: 4, name: 'ก๋วยเตี๋ยวไก่มะระ', shop: 'ร้านซุปยกล้อ', category: 'noodle', price: 60, spicyLevel: 1 },
    { id: 5, name: 'ก๋วยเตี๋ยวหมูตุ๋น', shop: 'ร้านซุปยกล้อ', category: 'noodle', price: 60, spicyLevel: 1 },
    { id: 6, name: 'ก๋วยเตี๋ยวต้มยำทะเล', shop: 'ร้านซุปยกล้อ', category: 'noodle', price: 70, spicyLevel: 3 },
    { id: 7, name: 'ชาเขียว', shop: 'ชาละอ่อน', category: 'drink', price: 20, spicyLevel: 0 },
    { id: 8, name: 'ชาไทย', shop: 'ชาละอ่อน', category: 'drink', price: 20, spicyLevel: 0 },
    { id: 9, name: 'พุดดิ้งผลไม้', shop: 'นวลนวล', category: 'dessert', price: 30, spicyLevel: 0 },
    { id: 10, name: 'ไอศกรีม', shop: 'นวลนวล', category: 'dessert', price: 30, spicyLevel: 0 }
];