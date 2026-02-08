// Invoice generation utility
export const generateInvoice = (order, user) => {
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice #${order.id}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
        .invoice-header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #4F46E5; padding-bottom: 20px; }
        .company-name { font-size: 28px; font-weight: bold; color: #4F46E5; margin-bottom: 5px; }
        .company-tagline { color: #666; font-size: 14px; }
        .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .invoice-details, .customer-details { width: 48%; }
        .section-title { font-weight: bold; color: #4F46E5; margin-bottom: 10px; font-size: 16px; }
        .detail-row { margin-bottom: 5px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .items-table th { background-color: #4F46E5; color: white; font-weight: bold; }
        .items-table tr:nth-child(even) { background-color: #f9f9f9; }
        .total-section { text-align: right; margin-top: 20px; }
        .total-row { margin-bottom: 5px; }
        .grand-total { font-size: 18px; font-weight: bold; color: #4F46E5; border-top: 2px solid #4F46E5; padding-top: 10px; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        .status-pending { background-color: #FEF3C7; color: #92400E; }
        .status-completed { background-color: #D1FAE5; color: #065F46; }
        .status-cancelled { background-color: #FEE2E2; color: #991B1B; }
      </style>
    </head>
    <body>
      <div class="invoice-header">
        <div class="company-name">KumbhConnect</div>
        <div class="company-tagline">Sacred Items for Your Spiritual Journey</div>
      </div>

      <div class="invoice-info">
        <div class="invoice-details">
          <div class="section-title">Invoice Details</div>
          <div class="detail-row"><strong>Invoice #:</strong> INV-${order.id}</div>
          <div class="detail-row"><strong>Order #:</strong> ${order.id}</div>
          <div class="detail-row"><strong>Date:</strong> ${new Date(order.date).toLocaleDateString('en-IN')}</div>
          <div class="detail-row"><strong>Status:</strong> <span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></div>
        </div>
        
        <div class="customer-details">
          <div class="section-title">Customer Details</div>
          <div class="detail-row"><strong>Name:</strong> ${user.name}</div>
          <div class="detail-row"><strong>Email:</strong> ${user.email}</div>
          <div class="detail-row"><strong>Customer ID:</strong> ${user.userId}</div>
        </div>
      </div>

      <div class="section-title">Order Items</div>
      <table class="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${order.items.map(item => `
            <tr>
              <td>${item.name}</td>
              <td>${item.quantity}</td>
              <td>₹${item.price.toFixed(2)}</td>
              <td>₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="total-section">
        <div class="total-row">Subtotal: ₹${order.total.toFixed(2)}</div>
        <div class="total-row">Shipping: FREE</div>
        <div class="total-row">Tax: ₹0.00</div>
        <div class="grand-total">Total: ₹${order.total.toFixed(2)}</div>
      </div>

      <div class="footer">
        <p>Thank you for your purchase!</p>
        <p>For any queries, contact us at support@kumbhconnect.com</p>
        <p>This is a computer-generated invoice.</p>
      </div>
    </body>
    </html>
  `;

  // Create and download PDF
  const printWindow = window.open('', '_blank');
  printWindow.document.write(invoiceHTML);
  printWindow.document.close();
  
  // Wait for content to load then print
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};

export default generateInvoice;
