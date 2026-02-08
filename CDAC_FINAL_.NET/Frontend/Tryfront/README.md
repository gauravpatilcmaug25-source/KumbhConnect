# KumbhConnect - Kumbh Mela Management System

A comprehensive web application for managing Kumbh Mela activities including product catalog, cart management, order processing, SOS requests, and notifications.

## 🚀 Quick Start

### Prerequisites
- .NET 8.0 SDK
- MySQL Server 8.0+
- Node.js 16+ and npm
- Visual Studio 2022 or VS Code

### Backend Setup

1. **Database Setup**
   ```sql
   -- Connect to MySQL and create database
   CREATE DATABASE kumbhconnect_db;
   CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'cdac';
   GRANT ALL PRIVILEGES ON kumbhconnect_db.* TO 'appuser'@'localhost';
   FLUSH PRIVILEGES;
   ```

2. **Backend Configuration**
   ```bash
   cd "KumbhBACK/KumbhBACK"
   
   # Restore packages
   dotnet restore
   
   # Run database migrations
   dotnet ef database update
   
   # Start the backend server
   dotnet run
   ```
   
   Backend will run on:
   - HTTP: http://localhost:5152
   - HTTPS: https://localhost:7098
   - Swagger UI: https://localhost:7098/swagger

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd Tryfront
   npm install
   ```

2. **Start Frontend**
   ```bash
   npm start
   ```
   
   Frontend will run on: http://localhost:3000

## 🔧 Testing & Verification

### Test Backend APIs
```bash
npm run test-backend
```

### Seed Database with Sample Products
```bash
npm run seed-db
```

## 🏗️ Architecture

### Backend (.NET 8 Web API)
- **Controllers**: Handle HTTP requests
- **Models**: Entity Framework models
- **DTOs**: Data Transfer Objects
- **Services**: Business logic layer
- **Data**: Database context and configurations

### Frontend (React 18)
- **Components**: Reusable UI components
- **Pages**: Route-specific page components
- **Context**: State management (Auth, Cart)
- **Services**: API communication layer
- **Utils**: Helper functions

## 📊 Database Schema

### Core Entities
- **Users**: User authentication and profiles
- **Products**: Product catalog
- **Cart/CartItems**: Shopping cart functionality
- **Orders/OrderItems**: Order management
- **SOSRequests**: Emergency requests
- **Notifications**: System notifications
- **LocationServices**: Location-based services

## 🔐 Authentication & Authorization

### User Roles
- **DEVOTEE**: Regular users (shopping, SOS requests)
- **AUTHORITY**: Emergency response personnel
- **ADMIN**: System administrators

### JWT Configuration
- Issuer: KumbhBACKAPI
- Audience: KumbhBACKClient
- Expiry: 60 minutes

## 🛒 E-commerce Features

### Product Management
- CRUD operations for products
- Image upload and storage
- Stock management
- Price management

### Shopping Cart
- Add/remove items
- Quantity management
- Guest cart (localStorage)
- User cart (database)
- Cart persistence across sessions

### Order Processing
- Place orders from cart
- Order history
- Order status tracking
- Payment integration ready

## 🚨 Emergency Features

### SOS Requests
- Create emergency requests
- Location tracking
- Status management (OPEN, IN_PROGRESS, RESOLVED)
- Emergency type categorization

### Notifications
- System-wide notifications
- Authority notifications
- Real-time updates

## 🗺️ Location Services
- Hospital locations
- Police stations
- Parking areas
- Other essential services

## 🔧 Troubleshooting

### Common Issues

1. **Products not loading**
   - Ensure backend is running on correct port (5152/7098)
   - Check database connection string
   - Verify migrations are applied: `dotnet ef database update`

2. **Cart not working**
   - Check user authentication
   - Verify API endpoints are accessible
   - Check browser console for errors

3. **CORS errors**
   - Ensure frontend URL is in CORS policy
   - Check if both HTTP and HTTPS are allowed

4. **Database connection issues**
   - Verify MySQL server is running
   - Check connection string in appsettings.json
   - Ensure database and user exist

### API Endpoints

#### Products
- GET `/api/products` - Get all products
- GET `/api/products/{id}` - Get product by ID
- POST `/api/products` - Create product (multipart/form-data)
- PUT `/api/products/{id}` - Update product
- DELETE `/api/products/{id}` - Delete product

#### Cart
- POST `/api/cart/AddToCart` - Add item to cart
- GET `/api/cart/{userId}` - Get user's cart
- DELETE `/api/cart/RemoveItem` - Remove item from cart
- DELETE `/api/cart/ClearCart/{userId}` - Clear entire cart

#### Orders
- POST `/api/order/PlaceOrder/{userId}` - Place order
- GET `/api/order/GetOrders/{userId}` - Get user's orders

#### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - User login

## 🚀 Deployment

### Backend Deployment
1. Publish the application: `dotnet publish -c Release`
2. Configure production database connection
3. Set up IIS or deploy to cloud service
4. Configure HTTPS certificates

### Frontend Deployment
1. Build for production: `npm run build`
2. Deploy build folder to web server
3. Configure environment variables
4. Set up reverse proxy if needed

## 📝 Environment Variables

### Backend (appsettings.json)
```json
{
  "ConnectionStrings": {
    "MySqlConnection": "server=localhost;port=3306;database=kumbhconnect_db;user=appuser;password=cdac;"
  },
  "Jwt": {
    "Key": "your-secret-key",
    "Issuer": "KumbhBACKAPI",
    "Audience": "KumbhBACKClient",
    "ExpiryMinutes": 60
  }
}
```

### Frontend (.env)
```
REACT_APP_API_BASE_URL=http://localhost:5152/api
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the troubleshooting section above
- Review API documentation in Swagger UI
- Check browser console for frontend errors
- Review backend logs for API issues