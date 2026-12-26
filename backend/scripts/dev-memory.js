// Chạy thử khi chưa có Atlas: dùng MongoDB tạm trong RAM, tắt là mất dữ liệu.
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('todoapp');
await import('../src/server.js');
