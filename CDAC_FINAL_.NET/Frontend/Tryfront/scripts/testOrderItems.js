const axios = require('axios');

const API_BASE_URL = 'https://localhost:7098/api';

async function testOrderItems() {
    console.log('🧪 Testing Order Items Storage...\n');

    try {
        const userId = 1;

        // Step 1: Clear any existing cart
        try {
            await axios.delete(`${API_BASE_URL}/cart/ClearCart/${userId}`);
            console.log('✅ Cleared existing cart');
        } catch (e) {
            console.log('ℹ️  No existing cart to clear');
        }

        // Step 2: Get a product
        const productsResponse = await axios.get(`${API_BASE_URL}/products`);
        if (!productsResponse.data || productsResponse.data.length === 0) {
            console.log('❌ No products found. Run: npm run seed-db');
            return;
        }
        
        const product = productsResponse.data[0];
        console.log(`✅ Using product: ${product.Name} (ID: ${product.ProductId})`);

        // Step 3: Add to cart
        await axios.post(`${API_BASE_URL}/cart/AddToCart`, {
            UserId: userId,
            ProductId: product.ProductId,
            Quantity: 2
        });
        console.log('✅ Added product to cart');

        // Step 4: Verify cart has items
        const cartResponse = await axios.get(`${API_BASE_URL}/cart/${userId}`);
        if (cartResponse.data && cartResponse.data.Items && cartResponse.data.Items.length > 0) {
            console.log(`✅ Cart has ${cartResponse.data.Items.length} items`);
        } else {
            console.log('❌ Cart is empty - cannot proceed');
            return;
        }

        // Step 5: Place order
        console.log('\\n📦 Placing order...');
        const orderResponse = await axios.post(`${API_BASE_URL}/order/PlaceOrder/${userId}`);
        
        if (orderResponse.data) {
            console.log('✅ Order placed successfully');
            console.log(`   Order ID: ${orderResponse.data.OrderId}`);
            console.log(`   Total: ₹${orderResponse.data.TotalAmount}`);
            console.log(`   Status: ${orderResponse.data.Status}`);
            console.log(`   Items count: ${orderResponse.data.Items?.length || 0}`);
            
            if (orderResponse.data.Items && orderResponse.data.Items.length > 0) {
                console.log('   Order Items:');
                orderResponse.data.Items.forEach(item => {
                    console.log(`     - ${item.ProductName}: Qty ${item.Quantity} @ ₹${item.Price}`);
                });
            } else {
                console.log('⚠️  No order items found in response');
            }
        }

        // Step 6: Test admin orders endpoint
        console.log('\\n👨‍💼 Testing admin orders...');
        const adminOrdersResponse = await axios.get(`${API_BASE_URL}/order/admin`);
        
        if (adminOrdersResponse.data && adminOrdersResponse.data.length > 0) {
            console.log(`✅ Admin can see ${adminOrdersResponse.data.length} orders`);
            
            const latestOrder = adminOrdersResponse.data[0];
            console.log(`   Latest Order #${latestOrder.OrderId}:`);
            console.log(`     Customer: ${latestOrder.User?.Name || 'Unknown'}`);
            console.log(`     Email: ${latestOrder.User?.Email || 'No email'}`);
            console.log(`     Phone: ${latestOrder.User?.MobileNumber || 'No phone'}`);
            console.log(`     Total: ₹${latestOrder.TotalAmount}`);
            console.log(`     Status: ${latestOrder.Status}`);
            console.log(`     Items: ${latestOrder.Items?.length || 0}`);
            
            if (latestOrder.Items && latestOrder.Items.length > 0) {
                console.log('     Products:');
                latestOrder.Items.forEach(item => {
                    console.log(`       - ${item.ProductName}: Qty ${item.Quantity} @ ₹${item.Price}`);
                });
            } else {
                console.log('     ⚠️  No items found in admin order view');
            }
        } else {
            console.log('❌ No orders found in admin view');
        }

        console.log('\\n🎉 Order items test completed!');

    } catch (error) {
        console.log('❌ Test failed');
        console.log(`   Error: ${error.response?.data || error.message}`);
        
        if (error.response?.status === 400) {
            console.log('\\n💡 Tip: Make sure cart has items before placing order');
        }
    }
}

testOrderItems().catch(console.error);