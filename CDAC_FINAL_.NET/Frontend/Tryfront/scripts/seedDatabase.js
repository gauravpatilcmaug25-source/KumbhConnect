const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_BASE_URL = 'http://localhost:5152/api';

// Sample products to seed
const sampleProducts = [
    {
        Name: 'Sacred Rudraksha Mala',
        Description: 'Authentic 108 bead Rudraksha mala for meditation and prayers',
        Price: 299.99,
        Stock: 50
    },
    {
        Name: 'Ganga Jal (Holy Water)',
        Description: 'Pure Ganga water in sealed bottle for religious ceremonies',
        Price: 49.99,
        Stock: 100
    },
    {
        Name: 'Brass Kalash',
        Description: 'Traditional brass kalash for puja and religious rituals',
        Price: 199.99,
        Stock: 25
    },
    {
        Name: 'Incense Sticks Set',
        Description: 'Premium quality incense sticks - Sandalwood, Rose, Jasmine',
        Price: 79.99,
        Stock: 75
    },
    {
        Name: 'Tilak Paste',
        Description: 'Natural tilak paste made from sandalwood and turmeric',
        Price: 29.99,
        Stock: 200
    }
];

async function seedProducts() {
    console.log('Seeding database with sample products...\n');

    for (let i = 0; i < sampleProducts.length; i++) {
        const product = sampleProducts[i];
        
        try {
            console.log(`${i + 1}. Adding product: ${product.Name}`);
            
            // Create FormData for multipart/form-data request
            const formData = new FormData();
            formData.append('Name', product.Name);
            formData.append('Description', product.Description);
            formData.append('Price', product.Price.toString());
            formData.append('Stock', product.Stock.toString());
            
            // Create a dummy image file (1x1 pixel PNG)
            const dummyImageBuffer = Buffer.from([
                0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
                0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
                0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, 0x00, 0x00, 0x00,
                0x0C, 0x49, 0x44, 0x41, 0x54, 0x08, 0xD7, 0x63, 0xF8, 0x00, 0x00, 0x00,
                0x01, 0x00, 0x01, 0x5C, 0xC2, 0x5D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
                0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
            ]);
            
            formData.append('image', dummyImageBuffer, {
                filename: `product_${i + 1}.png`,
                contentType: 'image/png'
            });

            const response = await axios.post(`${API_BASE_URL}/products`, formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log(`   ✅ Added successfully (ID: ${response.data.ProductId || response.data.productId})`);
            
        } catch (error) {
            console.log(`   ❌ Failed to add product`);
            console.log(`   Error: ${error.response?.data || error.message}`);
        }
    }

    console.log('\nProduct seeding completed!');
    
    // Verify products were added
    try {
        console.log('\nVerifying products in database...');
        const response = await axios.get(`${API_BASE_URL}/products`);
        console.log(`✅ Total products in database: ${response.data.length}`);
    } catch (error) {
        console.log('❌ Failed to verify products');
        console.log(`Error: ${error.response?.data || error.message}`);
    }
}

// Run the seeding
seedProducts().catch(console.error);