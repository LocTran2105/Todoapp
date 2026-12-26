import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGODB_URI, PORT = 5000 } = process.env;

if (!MONGODB_URI) {
  console.error('Thiếu biến môi trường MONGODB_URI (xem file .env.example)');
  process.exit(1);
}

// Một số mạng khiến Node không tra được địa chỉ mongodb+srv (lỗi querySrv).
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));

try {
  await mongoose.connect(MONGODB_URI);
  console.log('Đã kết nối MongoDB');
  createApp().listen(PORT, () => console.log(`API chạy tại http://localhost:${PORT}`));
} catch (error) {
  console.error('Không kết nối được MongoDB:', error.message);
  process.exit(1);
}
