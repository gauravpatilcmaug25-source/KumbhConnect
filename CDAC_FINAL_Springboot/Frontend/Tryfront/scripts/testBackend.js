const axios = require('axios');

const API_BASE_URL = 'http://localhost:5152/api';

async function testBackend() {
    console.log('Testing Backend APIs...\n');

    // Test 1: Get all products
    try {
        console.log('1. Testing GET /api/products');
        const response = await axios.get(`${API_BASE_URL}/products`);
        console.log('✅ Products API working');
        console.log(`   Found ${response.data.length} products`);
        if (response.data.length > 0) {
            console.log(`   Sample product: ${response.data[0].Name || response.data[0].name}`);
        }
    } catch (error) {
        console.log('❌ Products API failed');
        console.log(`   Error: ${error.response?.data || error.message}`);
    }

    console.log('');

    // Test 2: Test cart endpoint (will fail without user, but should return proper error)
    try {
        console.log('2. Testing GET /api/cart/1 (should return 404 for non-existent cart)');
        const response = await axios.get(`${API_BASE_URL}/cart/1`);
        console.log('✅ Cart API working');
        console.log(`   Response: ${JSON.stringify(response.data)}`);
    } catch (error) {
        if (error.response?.status === 404) {
            console.log('✅ Cart API working (returned expected 404)');
        } else {
            console.log('❌ Cart API failed');
            console.log(`   Error: ${error.response?.data || error.message}`);
        }
    }

    console.log('');

    // Test 3: Test order endpoint
    try {
        console.log('3. Testing GET /api/order/GetOrders/1');
        const response = await axios.get(`${API_BASE_URL}/order/GetOrders/1`);
        console.log('✅ Order API working');
        console.log(`   Found ${response.data.length} orders`);
    } catch (error) {
        console.log('❌ Order API failed');
        console.log(`   Error: ${error.response?.data || error.message}`);
    }

    console.log('');

    // Test 4: Test auth endpoint
    try {
        console.log('4. Testing POST /api/auth/login (with invalid credentials)');
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            Email: 'test@test.com',
            Password: 'wrongpassword'
        });
        console.log('⚠️  Auth API returned success (unexpected)');
    } catch (error) {
        if (error.response?.status === 401) {
            console.log('✅ Auth API working (returned expected 401)');
        } else {
            console.log('❌ Auth API failed');
            console.log(`   Error: ${error.response?.data || error.message}`);
        }
    }

    console.log('\nBackend test completed!');
}

// Run the test
testBackend().catch(console.error);