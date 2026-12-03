import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

async function generateOrderData() {
    console.log('Fetching existing customers and boms...');
    const { data: customers } = await supabase.from('customers').select('id, code, name');
    const { data: boms } = await supabase.from('boms').select('top_part_no, name').limit(50);
    
    if (!customers || customers.length === 0 || !boms || boms.length === 0) {
        console.log('Not enough base data (customers/boms) to generate order demo data.');
        return;
    }
    
    console.log(`Found ${customers.length} customers and ${boms.length} BOMs.`);
    
    const detailedOrdersToInsert = [];
    const statuses = ['Pending', 'Confirmed', 'In Production', 'Shipped', 'Delivered'];
    
    for (let i = 0; i < 40; i++) { // Generate 40 random orders
        const randomCustomer = customers[Math.floor(Math.random() * customers.length)];
        const randomBom = boms[Math.floor(Math.random() * boms.length)];
        
        // Random date within the next 4 months or past 1 month
        const date = new Date();
        date.setDate(date.getDate() + (Math.floor(Math.random() * 150) - 30));
        const requestedDateStr = date.toISOString().split('T')[0];
        
        // Confirmed date is 0-5 days after requested
        const confDate = new Date(date);
        confDate.setDate(confDate.getDate() + Math.floor(Math.random() * 5));
        const confirmedDateStr = confDate.toISOString().split('T')[0];
        
        const qty = Math.floor(Math.random() * 5000) + 100;
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        let actualDateStr = null;
        if (status === 'Shipped' || status === 'Delivered') {
            const actDate = new Date(confDate);
            // sometimes late
            actDate.setDate(actDate.getDate() + Math.floor(Math.random() * 10) - 2);
            actualDateStr = actDate.toISOString().split('T')[0];
        }
        
        detailedOrdersToInsert.push({
            order_no: `SO-${new Date().getFullYear()}${(new Date().getMonth()+1).toString().padStart(2, '0')}-${1000 + i}`,
            customer_id: String(randomCustomer.id),
            customer_name: randomCustomer.name,
            product_id: randomBom.top_part_no,
            product_name: randomBom.name || 'Unknown Product',
            quantity: qty,
            requested_date: requestedDateStr,
            confirmed_date: confirmedDateStr,
            actual_date: actualDateStr,
            status: status,
            month_index: date.getMonth(),
            is_terminated: false
        });
    }

    console.log(`Inserting ${detailedOrdersToInsert.length} mock detailed_orders...`);
    const { data: dData, error: dError } = await supabase
        .from('detailed_orders')
        .insert(detailedOrdersToInsert);
        
    if (dError) {
        console.error('Error inserting detailed_orders:', dError);
    } else {
        console.log('Detailed orders successfully inserted!');
    }
}

generateOrderData();
