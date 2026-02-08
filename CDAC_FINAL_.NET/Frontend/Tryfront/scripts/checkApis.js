process.env['NODE_TLS_REJECT_UNAUTHORIZED']='0';
const axios = require('axios');
(async () => {
  try {
    const p = await axios.get('https://localhost:7098/api/products');
    console.log('PRODUCTS_TYPE:', Array.isArray(p.data) ? 'array' : typeof p.data);
    console.log('PRODUCTS_SAMPLE:', JSON.stringify(p.data).slice(0,1000));
  } catch (e) {
    console.error('PROD_ERR', e.response ? e.response.data : e.message);
  }

  try {
    const userId = 1; // change if needed
    const c = await axios.get(`https://localhost:7098/api/cart/${userId}`);
    console.log('CART_SAMPLE:', JSON.stringify(c.data).slice(0,1000));
  } catch (e) {
    console.error('CART_ERR', e.response ? e.response.data : e.message);
  }
})();
