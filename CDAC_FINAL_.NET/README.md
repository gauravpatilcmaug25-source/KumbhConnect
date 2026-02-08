# KumbhConnect - Full Stack .NET + React Application

## 🎯 Project Overview
**KumbhConnect** is a comprehensive digital platform for the Kumbh Mela festival, built with **.NET 8 Web API** backend and **React (Vite)** frontend. This README focuses on the **Authentication System**, **JWT Implementation**, and **Razorpay Payment Integration** - the core components I've implemented.

---

## 🏗️ Architecture Overview

```
Frontend (React + Vite)          Backend (.NET 8 Web API)          Database (MySQL)
├── Login/Register Pages    ←→   ├── AuthController              ←→  ├── Users Table
├── JWT Token Management    ←→   ├── JWT Authentication         ←→  ├── Products Table  
├── Protected Routes        ←→   ├── Role-based Authorization   ←→  ├── Orders Table
├── Razorpay Integration    ←→   ├── Order Management          ←→  ├── Cart Tables
└── Context Management      ←→   └── Payment Processing        ←→  └── Other Tables
```

---

## 🔐 Authentication Flow - Complete Explanation

### 1. **Registration Process** (`/register`)

**Frontend Component**: `Frontend/Tryfront/src/pages/Register.jsx`

**What happens when user registers:**

1. **User Interface**: 
   - Clean, modern form with role selection (Devotee/Authority/Admin)
   - Real-time validation for email format, mobile number (10-15 digits only)
   - Password confirmation matching

2. **Frontend Validation**:
   ```javascript
   // Email validation
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   
   // Mobile validation (digits only, 10-15 length)
   const mobileRegex = /^[0-9]{10,15}$/;
   
   // Password length check (minimum 6 characters)
   if (formData.password.length < 6) {
       setError('Password must be at least 6 characters long');
   }
   ```

3. **API Call**: 
   ```javascript
   // authService.js - register function
   const payload = {
       Name: userData.name?.trim(),
       Email: userData.email?.trim().toLowerCase(),
       MobileNumber: userData.mobileNumber?.trim().replace(/\D/g, ''),
       Password: userData.password,
       Role: userData.role?.toUpperCase() || 'DEVOTEE'
   };
   ```

4. **Backend Processing** (`AuthController.cs`):
   ```csharp
   [HttpPost("register")]
   public async Task<IActionResult> Register(RegisterDto dto)
   {
       // Check if email already exists
       if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
       {
           return BadRequest(new ApiResponse<string>(false, "Email already exists", null));
       }

       // Create new user with hashed password
       var user = new User
       {
           Name = dto.Name,
           Email = dto.Email,
           PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password), // Password hashing
           MobileNumber = dto.MobileNumber,
           Role = dto.Role
       };

       _context.Users.Add(user);
       await _context.SaveChangesAsync();
       return Ok(new ApiResponse<string>(true, "User registered successfully", null));
   }
   ```

**Why this approach:**
- **Security**: Passwords are hashed using BCrypt before storing
- **Validation**: Multiple layers of validation (frontend + backend)
- **User Experience**: Real-time feedback and clear error messages

---

### 2. **Login Process** (`/login`)

**Frontend Component**: `Frontend/Tryfront/src/pages/Login.jsx`

**Complete Login Flow:**

1. **User Interface**:
   - Elegant login form with email and password fields
   - Quick login buttons for testing (devotee/admin/authority)
   - Loading states and error handling

2. **Authentication Request**:
   ```javascript
   // AuthContext.jsx - login function
   const login = async (email, password) => {
       setLoading(true);
       try {
           const result = await authService.login(email, password);
           if (result.success) {
               setUser(result.user); // Update global state
           }
           return result;
       } finally {
           setLoading(false);
       }
   };
   ```

3. **Backend Authentication** (`AuthController.cs`):
   ```csharp
   [HttpPost("login")]
   public async Task<IActionResult> Login(LoginDto dto)
   {
       // Find user by email
       var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);

       // Verify password using BCrypt
       if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
       {
           return Unauthorized(new ApiResponse<string>(false, "Invalid credentials", null));
       }

       // Generate JWT token
       var token = GenerateJwtToken(user);
       return Ok(new ApiResponse<string>(true, "Login successful", token));
   }
   ```

4. **Role-based Redirection**:
   ```javascript
   // Login.jsx - handleSubmit
   const result = await login(email, password);
   if (result.success) {
       const role = result.user.role.toUpperCase();
       if (role === 'ADMIN') navigate('/dashboard/admin');
       else if (role === 'AUTHORITY') navigate('/dashboard/authority');
       else navigate('/dashboard/devotee');
   }
   ```

---

## 🔑 JWT Implementation - Deep Dive

### **JWT Token Generation** (Backend)

```csharp
private string GenerateJwtToken(User user)
{
    // Create claims (user information stored in token)
    var claims = new[]
    {
        new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role) // Used for authorization
    };

    // Create signing key from configuration
    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(_config["Jwt:Key"])
    );

    var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

    // Create token with expiration
    var token = new JwtSecurityToken(
        issuer: _config["Jwt:Issuer"],
        audience: _config["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(
            int.Parse(_config["Jwt:ExpiryMinutes"])
        ),
        signingCredentials: creds
    );

    return new JwtSecurityTokenHandler().WriteToken(token);
}
```

### **JWT Configuration** (`appsettings.json`)

```json
{
  "Jwt": {
    "Key": "ThisIsASecretKeyForKumbhBACK12345",
    "Issuer": "KumbhBACKAPI",
    "Audience": "KumbhBACKClient",
    "ExpiryMinutes": 60
  }
}
```

### **JWT Middleware Setup** (`Program.cs`)

```csharp
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"])
        )
    };
});
```

### **Frontend JWT Handling**

**Token Storage & Management**:
```javascript
// authService.js - Token decoding and storage
function decodeJWT(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (error) {
        console.error('Error decoding JWT:', error);
        return null;
    }
}

// Extract user info from token
const user = {
    userId: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
    email: decodedToken['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
    role: decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
};

// Store in localStorage
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
```

**Automatic Token Attachment**:
```javascript
// apiService.js - Axios interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    }
);
```

---

## 💳 Razorpay Payment Integration

### **Frontend Implementation** (`Checkout.jsx`)

**Payment Flow:**

1. **Razorpay Script Loading**:
   ```javascript
   // Dynamic script loading
   if (!window.Razorpay) {
       const script = document.createElement('script');
       script.src = 'https://checkout.razorpay.com/v1/checkout.js';
       script.async = true;
       document.body.appendChild(script);
       await new Promise((resolve) => { script.onload = resolve; });
   }
   ```

2. **Payment Options Configuration**:
   ```javascript
   const options = {
       key: 'rzp_test_RyvryxzVfK0Oi9', // Test key
       amount: totalAmount * 100, // Amount in paise (₹1 = 100 paise)
       currency: 'INR',
       name: 'KumbhConnect',
       description: 'Sacred Items Purchase',
       handler: async function (response) {
           // Success callback - Create order in backend
           const orderResult = await apiService.placeOrder(user.userId);
           if (orderResult.success) {
               setCurrentOrderId(orderResult.data?.id);
               await clearCart();
               setSuccess(true);
               setTimeout(() => { navigate('/dashboard/devotee/orders'); }, 3000);
           }
       },
       prefill: {
           name: formData.fullName,
           email: formData.email,
           contact: formData.mobileNumber
       },
       theme: { color: '#1E3A8A' },
       modal: { 
           ondismiss: () => { setLoading(false); } // Handle payment cancellation
       }
   };
   ```

3. **Payment Execution**:
   ```javascript
   const rzp = new window.Razorpay(options);
   rzp.open(); // Opens Razorpay payment modal
   ```

**Why Razorpay:**
- **Easy Integration**: Simple JavaScript SDK
- **Multiple Payment Methods**: Cards, UPI, Net Banking, Wallets
- **Test Environment**: Safe testing with test keys
- **Indian Market**: Optimized for Indian payment preferences

---

## 🛡️ Security Implementation

### **Password Security**
- **BCrypt Hashing**: Industry-standard password hashing
- **Salt Rounds**: Automatic salt generation for each password
- **No Plain Text**: Passwords never stored in plain text

### **JWT Security**
- **HMAC SHA256**: Strong signing algorithm
- **Token Expiration**: 60-minute expiry for security
- **Claims-based**: User info embedded in token
- **Automatic Logout**: On token expiry or 401 errors

### **API Security**
- **CORS Configuration**: Restricted to frontend origin
- **Authorization Attributes**: Role-based access control
- **Input Validation**: DTO validation on all endpoints

---

## 📱 User Experience Flow

### **For Devotees (Regular Users):**
1. **Registration** → Choose "Devotee" role → Fill details → Account created
2. **Login** → Redirected to `/dashboard/devotee`
3. **Browse Products** → Add to cart → Proceed to checkout
4. **Payment** → Razorpay integration → Order confirmation
5. **Order Management** → View order history and status

### **For Admins:**
1. **Login** → Redirected to `/dashboard/admin`
2. **Product Management** → Add/Edit/Delete products
3. **User Management** → View all users and their roles
4. **Order Management** → View all orders across platform

### **For Authority:**
1. **Login** → Redirected to `/dashboard/authority`
2. **SOS Management** → Handle emergency requests
3. **Notification Management** → Send announcements
4. **Monitoring** → Oversee platform activities

---

## 🔄 State Management

### **AuthContext** - Global Authentication State
```javascript
// AuthContext.jsx
const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login on app start
    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
            setUser(currentUser);
        }
        setLoading(false);
    }, []);

    const value = {
        user,        // Current logged-in user
        login,       // Login function
        logout,      // Logout function
        loading      // Loading state
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
```

### **Protected Routes**
```javascript
// App.jsx - Route protection based on authentication
const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" />;
};
```

---

## 🗄️ Database Schema (Key Tables)

### **Users Table**
```sql
CREATE TABLE Users (
    UserId INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    MobileNumber VARCHAR(15),
    Role ENUM('DEVOTEE', 'ADMIN', 'AUTHORITY') DEFAULT 'DEVOTEE',
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### **Products Table**
```sql
CREATE TABLE Products (
    ProductId INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(200) NOT NULL,
    Description TEXT,
    Price DECIMAL(10,2) NOT NULL,
    ImageUrl VARCHAR(500),
    Category VARCHAR(100),
    IsActive BOOLEAN DEFAULT TRUE
);
```

### **Orders Table**
```sql
CREATE TABLE Orders (
    OrderId INT PRIMARY KEY AUTO_INCREMENT,
    UserId INT,
    TotalAmount DECIMAL(10,2) NOT NULL,
    Status ENUM('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED') DEFAULT 'PENDING',
    OrderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
```

---

## 🚀 How to Run the Project

### **Backend Setup:**
1. **Prerequisites**: .NET 8 SDK, MySQL Server
2. **Database**: Create MySQL database `kumbhconnect_db`
3. **Connection String**: Update in `appsettings.json`
4. **Run Migrations**: `dotnet ef database update`
5. **Start API**: `dotnet run` (Runs on https://localhost:7139)

### **Frontend Setup:**
1. **Prerequisites**: Node.js 18+
2. **Install Dependencies**: `npm install`
3. **Environment**: Create `.env` with API URL
4. **Start Development**: `npm run dev` (Runs on http://localhost:3000)

---

## 🎯 Key Features I Implemented

### ✅ **Authentication System**
- Complete user registration with validation
- Secure login with BCrypt password hashing
- JWT token generation and management
- Role-based access control (Admin/Authority/Devotee)

### ✅ **JWT Implementation**
- Token generation with user claims
- Automatic token attachment to API requests
- Token expiration handling
- Secure token storage in localStorage

### ✅ **Razorpay Integration**
- Dynamic script loading
- Payment modal integration
- Success/failure handling
- Order creation post-payment

### ✅ **Security Features**
- Password hashing with BCrypt
- CORS configuration
- Input validation
- Protected API endpoints

---

## 🎤 Evaluation Points to Explain

### **1. Authentication Flow**
"When a user registers, their password is hashed using BCrypt before storing in the database. During login, we verify the password hash and generate a JWT token containing user claims like ID, email, and role. This token is sent to the frontend and stored in localStorage for subsequent API calls."

### **2. JWT Implementation**
"The JWT token contains encrypted user information and has a 60-minute expiry. Every API request automatically includes this token in the Authorization header. The backend validates the token and extracts user information for authorization decisions."

### **3. Razorpay Integration**
"For payments, we dynamically load the Razorpay script and configure payment options including amount, user details, and success callbacks. Upon successful payment, we create the order in our backend and clear the user's cart."

### **4. Security Measures**
"We implement multiple security layers: BCrypt for password hashing, JWT for stateless authentication, CORS for API protection, and input validation on both frontend and backend."

### **5. User Experience**
"The application provides role-based dashboards, real-time form validation, loading states, error handling, and seamless navigation between different user flows."

---

## 📊 Technical Decisions & Justifications

### **Why JWT over Sessions?**
- **Stateless**: No server-side session storage needed
- **Scalable**: Works well with multiple server instances
- **Mobile-friendly**: Easy to implement in mobile apps
- **Cross-domain**: Works across different domains

### **Why BCrypt for Passwords?**
- **Industry Standard**: Widely accepted and tested
- **Adaptive**: Can increase complexity over time
- **Salt Included**: Automatic salt generation
- **Slow by Design**: Resistant to brute force attacks

### **Why Razorpay?**
- **Indian Market**: Optimized for Indian payment methods
- **Easy Integration**: Simple JavaScript SDK
- **Test Environment**: Safe development and testing
- **Multiple Options**: Supports cards, UPI, wallets, net banking

---

This README provides a complete understanding of the authentication, JWT, and payment systems I've implemented. Each section explains not just the "what" but also the "why" and "how" for thorough evaluation understanding.