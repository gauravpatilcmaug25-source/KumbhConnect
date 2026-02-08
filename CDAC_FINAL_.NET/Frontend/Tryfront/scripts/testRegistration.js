const axios = require('axios');

const API_BASE_URL = 'https://localhost:7098/api';

// Test data
const testUsers = [
    {
        Name: 'Test Devotee',
        Email: 'devotee@test.com',
        MobileNumber: '9876543210',
        Password: 'Password123!',
        Role: 'DEVOTEE'
    },
    {
        Name: 'Test Authority',
        Email: 'authority@test.com',
        MobileNumber: '9876543211',
        Password: 'Password123!',
        Role: 'AUTHORITY'
    },
    {
        Name: 'Test Admin',
        Email: 'admin@test.com',
        MobileNumber: '9876543212',
        Password: 'Password123!',
        Role: 'ADMIN'
    }
];

async function testRegistration() {
    console.log('🧪 Testing Registration API...\n');

    for (const user of testUsers) {
        try {
            console.log(`📝 Registering ${user.Role}: ${user.Email}`);
            console.log('   Payload:', JSON.stringify(user, null, 2));
            
            const response = await axios.post(`${API_BASE_URL}/auth/register`, user, {
                headers: {
                    'Content-Type': 'application/json'
                },
                validateStatus: function (status) {
                    return status < 500; // Don't throw on 4xx errors
                }
            });

            if (response.status === 200 || response.status === 201) {
                console.log(`✅ Registration successful!`);
                console.log('   Response:', response.data);
            } else {
                console.log(`❌ Registration failed with status ${response.status}`);
                console.log('   Error:', response.data);
            }
        } catch (error) {
            console.log(`❌ Request failed`);
            console.log('   Error:', error.message);
            if (error.response) {
                console.log('   Status:', error.response.status);
                console.log('   Data:', error.response.data);
            }
        }
        console.log('');
    }

    console.log('✅ Registration test completed!');
}

testRegistration().catch(console.error);
