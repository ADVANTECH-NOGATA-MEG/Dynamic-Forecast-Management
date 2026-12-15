import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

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

async function generateOrderData() {
    const orders = generateOrders();

    console.log(`Generated ${orders.length} mock orders`);

    const detailedOrdersToInsert = orders.map(order => ({
        order_id: order.id,
        customer_name: order.customer,
        amount: order.amount,
        status: order.status,
        order_date: order.date
    }));

    console.log(`Inserting ${detailedOrdersToInsert.length} mock detailed_orders...`);
    const { error: dError } = await supabase
        .from('detailed_orders')
        .insert(detailedOrdersToInsert);

    if (dError) {
        console.error('Error inserting detailed_orders:', dError);
    } else {
        console.log('Detailed orders successfully inserted!');
    }
}

generateOrderData();
