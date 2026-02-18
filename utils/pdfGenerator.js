import * as Print from 'expo-print';

export const generatePDF = async (data) => {
  const { 
    shopProfile, 
    products, 
    gstRate, 
    subtotal, 
    gstAmount, 
    total,
    invoiceNumber,
    date,
    time 
  } = data;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invoice ${invoiceNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background: #f3f4f6;
          padding: 20px;
          line-height: 1.5;
        }
        
        .invoice {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          overflow: hidden;
        }
        
        .header {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: white;
          padding: 40px 30px;
          text-align: center;
        }
        
        .shop-name {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        
        .shop-details {
          font-size: 14px;
          opacity: 0.9;
          margin: 4px 0;
        }
        
        .badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          margin-top: 8px;
        }
        
        .invoice-info {
          display: flex;
          justify-content: space-between;
          padding: 25px 30px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .info-box {
          text-align: center;
          flex: 1;
        }
        
        .info-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }
        
        .info-value {
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
        }
        
        .customer-info {
          padding: 25px 30px;
          border-bottom: 1px solid #e2e8f0;
        }
        
        .customer-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        
        .customer-name {
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 4px;
        }
        
        .customer-address {
          font-size: 14px;
          color: #64748b;
        }
        
        .items-table {
          padding: 25px 30px;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
        }
        
        th {
          text-align: left;
          padding: 12px 8px;
          background: #f1f5f9;
          color: #475569;
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        td {
          padding: 16px 8px;
          border-bottom: 1px solid #e2e8f0;
          color: #1e293b;
        }
        
        .item-name {
          font-weight: 500;
          margin-bottom: 4px;
        }
        
        .item-unit {
          font-size: 12px;
          color: #64748b;
        }
        
        .text-right {
          text-align: right;
        }
        
        .summary {
          background: #f8fafc;
          margin: 0 30px 25px 30px;
          padding: 20px;
          border-radius: 12px;
        }
        
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          color: #475569;
        }
        
        .summary-row.total {
          border-top: 2px solid #2563eb;
          margin-top: 8px;
          padding-top: 16px;
          font-size: 20px;
          font-weight: 700;
          color: #2563eb;
        }
        
        .footer {
          background: #f1f5f9;
          padding: 20px 30px;
          text-align: center;
          color: #64748b;
          font-size: 13px;
        }
        
        .thank-you {
          font-size: 16px;
          font-weight: 600;
          color: #2563eb;
          margin-bottom: 4px;
        }
        
        .divider {
          height: 1px;
          background: #e2e8f0;
          margin: 16px 0;
        }
        
        .watermark {
          position: fixed;
          bottom: 20px;
          right: 20px;
          opacity: 0.1;
          font-size: 60px;
          font-weight: bold;
          color: #2563eb;
          transform: rotate(-15deg);
          pointer-events: none;
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="watermark">POS BILL</div>
        
        <div class="header">
          <h1 class="shop-name">${shopProfile.shopName}</h1>
          <p class="shop-details">${shopProfile.ownerName}</p>
          <p class="shop-details">📞 ${shopProfile.phone}</p>
          <p class="shop-details">📍 ${shopProfile.address}</p>
          ${shopProfile.gstin ? `<div class="badge">GSTIN: ${shopProfile.gstin}</div>` : ''}
        </div>
        
        <div class="invoice-info">
          <div class="info-box">
            <div class="info-label">Invoice Number</div>
            <div class="info-value">${invoiceNumber}</div>
          </div>
          <div class="info-box">
            <div class="info-label">Date</div>
            <div class="info-value">${date}</div>
          </div>
          <div class="info-box">
            <div class="info-label">Time</div>
            <div class="info-value">${time}</div>
          </div>
        </div>
        
        <div class="customer-info">
          <div class="customer-label">Bill To</div>
          <div class="customer-name">Walk-in Customer</div>
          <div class="customer-address">Cash Sale</div>
        </div>
        
        <div class="items-table">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th class="text-right">Price</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(product => `
                <tr>
                  <td>
                    <div class="item-name">${product.name}</div>
                    <div class="item-unit">${product.unitType}</div>
                  </td>
                  <td class="text-right">₹${product.unitPrice.toFixed(2)}</td>
                  <td class="text-right">${product.quantity}</td>
                  <td class="text-right">₹${(product.unitPrice * product.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>₹${subtotal.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>GST (${gstRate}%):</span>
            <span>₹${gstAmount.toFixed(2)}</span>
          </div>
          <div class="divider"></div>
          <div class="summary-row total">
            <span>Grand Total:</span>
            <span>₹${total.toFixed(2)}</span>
          </div>
        </div>
        
        <div class="footer">
          <div class="thank-you">Thank you for your business!</div>
          <p style="margin-top: 8px;">This is a computer generated invoice</p>
          <p style="margin-top: 4px; font-size: 11px;">For any queries, please contact ${shopProfile.phone}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await Print.printToFileAsync({ 
    html,
    base64: false
  });
};