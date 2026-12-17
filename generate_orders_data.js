import 'dotenv/config';
import path from 'node:path';
import Database from 'better-sqlite3';

// Seeds mock orders into the LOCAL SQLite database (data/app.db, or DB_PATH).
const db = new Database(process.env.DB_PATH ? path.resolve(process.env.DB_PATH) : path.resolve('data', 'app.db'));
db.exec(`CREATE TABLE IF NOT EXISTS detailed_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  customer_name TEXT NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL,
  order_date TEXT NOT NULL
)`);

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function generateOrders(count = 100) {
    const orders = [];
    const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    const customers = ['Customer A', 'Customer B', 'Customer C', 'Customer D'];

    for (let i = 0; i < count; i++) {
        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - randomInt(0, 365));

        orders.push({
            id: i + 1,
            customer: randomFrom(customers),
            amount: randomInt(100, 10000),
            status: randomFrom(statuses),
            date: orderDate.toISOString().split('T')[0]
        });
    }

    return orders;
}

function generateOrderData() {
    const orders = generateOrders();
    console.log(`Generated ${orders.length} mock orders`);

    const insert = db.prepare('INSERT INTO detailed_orders (order_id, customer_name, amount, status, order_date) VALUES (?, ?, ?, ?, ?)');
    db.transaction(() => {
        for (const o of orders) insert.run(o.id, o.customer, o.amount, o.status, o.date);
    })();
    console.log('Detailed orders successfully inserted into the local database!');
}

generateOrderData();
