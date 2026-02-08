# 🕉️ KumbhConnect - Authentication & Payment Module Documentation

## 📋 My Contribution Areas
1. **User Registration** (with Email OTP Verification)
2. **User Login** (with JWT Authentication)
3. **JWT Token Management** (Session Management)
4. **Email Service** (OTP Sending)
5. **Razorpay Payment Integration**

---

## 🔐 1. REGISTRATION FLOW

### **Frontend Flow**

#### **Page: Register.jsx** (`Frontend/Tryfront/src/pages/Register.jsx`)

**Step 1: User Fills Registration Form**
```
User visits: http://localhost:5173/register
↓
Fills form:
  - Name
  - Email
  - Mobile Number (10 digits)
  - Password
  - Confirm Password
  - Role (USER/ADMIN/AUTHORITY)
```

**Step 2: Form Validation (Client-Side)**
```javascript
// Location: Register.jsx - validateForm()
const validateForm = () => {
    const errors = {};

    // Name validation (min 2 characters)
    if (!formData.name || formData.name.trim().length < 2) {
        errors.name = 'Name must be at least 2 characters';
    }

    // Email validation (regex)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        errors.email = 'Invalid email format';
    }

    // Mobile validation (exactly 10 digits)
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(formData.mobileNumber)) {
        errors.mobileNumber = 'Mobile number must be 10 digits';
    }

    // Password validation (min 6 characters)
    if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
    }

    // Password match validation
    if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
    }

    return Object.keys(errors).length === 0;
};
```

**Step 3: API Call to Backend**
```javascript
// Location: authService.js - register()
export const register = async (userData) => {
    const payload = {
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        mobileNumber: userData.mobileNumber.trim(),
        password: userData.password,
        role: userData.role
    };

    const response = await axiosInstance.post('/auth/register', payload);
    return response.data;
};
```

### **Backend Flow**

#### **Controller: AuthController.java** (`KumbhConnect/src/main/java/com/kumbhconnect/api/controller/AuthController.java`)

**Step 1: Receive Registration Request**
```java
@PostMapping("/register")
public ResponseEntity<?> register(@Valid @RequestBody RegisterRequestDto dto) {
    
    // 1. Check if email already exists
    if (userRepository.existsByEmail(dto.getEmail())) {
        return ResponseEntity.badRequest()
            .body("Email already registered");
    }

    // 2. Hash the password using BCrypt
    String hashedPassword = passwordEncoder.encode(dto.getPassword());
    
    // 3. Create new user object
    User user = new User();
    user.setName(dto.getName());
    user.setEmail(dto.getEmail());
    user.setMobileNumber(dto.getMobileNumber());
    user.setPassword(hashedPassword);
    user.setRole(dto.getRole());
    
    // 4. Set verification status
    if (dto.getRole().equals("USER")) {
        user.setVerified(true);  // Auto-verify USER
    } else {
        user.setVerified(false); // ADMIN/AUTHORITY need OTP
    }
    
    // 5. Save user to database
    userRepository.save(user);

    // 6. Send OTP for ADMIN/AUTHORITY
    if (dto.getRole().equals("ADMIN") || dto.getRole().equals("AUTHORITY")) {
        String otp = otpUtil.generateOTP(user.getEmail());
        emailUtil.sendOTPEmail(user.getEmail(), otp);
        
        return ResponseEntity.ok(Map.of(
            "message", "OTP sent to your email",
            "requiresOTP", true
        ));
    }

    return ResponseEntity.ok(Map.of(
        "message", "Registration successful",
        "requiresOTP", false
    ));
}
```

**Classes Involved:**
- `AuthController.java` - Handles HTTP request
- `RegisterRequestDto.java` - Validates input data
- `User.java` - Entity model
- `UserRepository.java` - Database operations
- `BCryptPasswordEncoder` - Password hashing
- `OTPUtil.java` - OTP generation
- `EmailUtil.java` - Email sending

---

## 📧 2. EMAIL OTP VERIFICATION FLOW

### **OTP Generation**

#### **Class: OTPUtil.java** (`KumbhConnect/src/main/java/com/kumbhconnect/api/util/OTPUtil.java`)

```java
@Component
public class OTPUtil {
    
    // Store OTP temporarily (email -> OTP + expiry time)
    private final Map<String, OTPData> otpStorage = new ConcurrentHashMap<>();

    // Generate 6-digit random OTP
    public String generateOTP(String email) {
        Random random = new Random();
        String otp = String.format("%06d", random.nextInt(999999));
        
        // Store with 10-minute expiry
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(10);
        otpStorage.put(email, new OTPData(otp, expiryTime));
        
        return otp;
    }

    // Validate OTP
    public boolean validateOTP(String email, String otp) {
        OTPData data = otpStorage.get(email);
        
        if (data == null) {
            return false; // No OTP found
        }
        
        // Check if OTP matches and not expired
        boolean isValid = data.otp().equals(otp) && 
                         LocalDateTime.now().isBefore(data.expiryTime());
        
        if (isValid) {
            otpStorage.remove(email); // Remove after successful validation
        }
        
        return isValid;
    }

    private record OTPData(String otp, LocalDateTime expiryTime) {}
}
```

### **Email Sending**

#### **Class: EmailUtil.java** (`KumbhConnect/src/main/java/com/kumbhconnect/api/util/EmailUtil.java`)

```java
@Component
public class EmailUtil {
    
    @Autowired
    private JavaMailSender mailSender;

    public void sendOTPEmail(String toEmail, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setTo(toEmail);
            helper.setSubject("KumbhConnect - OTP Verification");
            helper.setText(buildEmailBody(otp), true); // true = HTML
            
            mailSender.send(message);
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

    private String buildEmailBody(String otp) {
        return """
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #1E3A8A;">KumbhConnect OTP Verification</h2>
                <p>Your OTP for registration is:</p>
                <h1 style="color: #1E3A8A; font-size: 36px;">%s</h1>
                <p>This OTP is valid for 10 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
            </body>
            </html>
            """.formatted(otp);
    }
}
```

**Email Configuration** (`application.properties`):
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### **OTP Verification Frontend**

#### **Page: VerifyOTP.jsx** (`Frontend/Tryfront/src/pages/VerifyOTP.jsx`)

```javascript
const handleVerifyOTP = async () => {
    const result = await authService.verifyOTP(email, otp);
    
    if (result.success) {
        // OTP verified successfully
        navigate('/login', { state: { email } });
    } else {
        setError('Invalid or expired OTP');
    }
};
```

#### **Backend Verification**

```java
@PostMapping("/verify-otp")
public ResponseEntity<?> verifyOTP(@RequestBody VerifyOTPDto dto) {
    
    // Validate OTP
    if (otpUtil.validateOTP(dto.getEmail(), dto.getOtp())) {
        
        // Find user and activate account
        User user = userRepository.findByEmail(dto.getEmail())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setVerified(true);
        userRepository.save(user);
        
        return ResponseEntity.ok("Account verified successfully");
    }
    
    return ResponseEntity.badRequest().body("Invalid or expired OTP");
}
```

**Complete Flow:**
```
1. User registers with ADMIN/AUTHORITY role
   ↓
2. Backend generates 6-digit OTP (e.g., "123456")
   ↓
3. OTP stored in memory with 10-minute expiry
   ↓
4. Email sent via Gmail SMTP
   ↓
5. User receives email with OTP
   ↓
6. User enters OTP on VerifyOTP.jsx page
   ↓
7. Backend validates OTP (checks match + expiry)
   ↓
8. If valid: user.verified = true
   ↓
9. User can now login
```

---

## 🔑 3. LOGIN FLOW

### **Frontend Flow**

#### **Page: Login.jsx** (`Frontend/Tryfront/src/pages/Login.jsx`)

**Step 1: User Enters Credentials**
```javascript
const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!email || !password) {
        setError('Please enter both email and password.');
        return;
    }

    // Call login API
    const result = await login(email, password);
    
    if (result.success) {
        // Redirect based on role
        const role = result.user.role.toUpperCase();
        if (role === 'ADMIN') {
            navigate('/dashboard/admin');
        } else if (role === 'AUTHORITY') {
            navigate('/dashboard/authority');
        } else {
            navigate('/dashboard/devotee');
        }
    } else {
        setError(result.message);
    }
};
```

**Step 2: API Call**
```javascript
// Location: authService.js
export const login = async (email, password) => {
    const response = await axiosInstance.post('/auth/login', {
        email: email.trim(),
        password: password
    });

    const { token, userId, name, email: userEmail, role } = response.data;

    // Store token and user info
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({
        userId, name, email: userEmail, role
    }));

    return { success: true, user: { userId, name, email: userEmail, role } };
};
```

### **Backend Flow**

#### **Controller: AuthController.java**

```java
@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody LoginRequestDto dto) {
    
    try {
        // 1. Authenticate user (Spring Security)
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                dto.getEmail(), 
                dto.getPassword()
            )
        );

        // 2. Load user from database
        User user = userRepository.findByEmail(dto.getEmail())
            .orElseThrow(() -> new RuntimeException("User not found"));

        // 3. Check if account is verified
        if (!user.isVerified()) {
            return ResponseEntity.status(403)
                .body("Account not verified. Please verify OTP.");
        }

        // 4. Generate JWT token
        String token = jwtUtil.generateToken(
            user.getEmail(), 
            user.getRole(), 
            user.getId()
        );

        // 5. Return response
        LoginResponseDto response = new LoginResponseDto(
            token,
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole()
        );

        return ResponseEntity.ok(response);

    } catch (AuthenticationException e) {
        return ResponseEntity.status(401)
            .body("Invalid email or password");
    }
}
```

**Classes Involved:**
- `AuthController.java` - Handles login request
- `LoginRequestDto.java` - Input validation
- `LoginResponseDto.java` - Response format
- `AuthenticationManager` - Spring Security authentication
- `UserRepository.java` - Database query
- `JwtUtil.java` - Token generation
- `BCryptPasswordEncoder` - Password verification

---

## 🎫 4. JWT TOKEN MANAGEMENT

### **JWT Generation**

#### **Class: JwtUtil.java** (`KumbhConnect/src/main/java/com/kumbhconnect/api/config/JwtUtil.java`)

```java
@Component
public class JwtUtil {
    
    @Value("${jwt.secret}")
    private String SECRET_KEY = "kumbhconnect_secret_key_2024";
    
    @Value("${jwt.expiration}")
    private long EXPIRATION_TIME = 86400000; // 24 hours

    // Generate JWT Token
    public String generateToken(String email, String role, Long userId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        claims.put("userId", userId);
        
        return Jwts.builder()
            .setClaims(claims)
            .setSubject(email)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
            .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
            .compact();
    }

    // Extract email from token
    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // Extract role from token
    public String extractRole(String token) {
        return extractClaim(token, claims -> claims.get("role", String.class));
    }

    // Validate token
    public boolean validateToken(String token, String email) {
        final String tokenEmail = extractEmail(token);
        return (tokenEmail.equals(email) && !isTokenExpired(token));
    }

    // Check if token is expired
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
            .setSigningKey(SECRET_KEY)
            .parseClaimsJws(token)
            .getBody();
    }
}
```

**JWT Token Structure:**
```
Header:
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload:
{
  "sub": "user@example.com",
  "role": "USER",
  "userId": 1,
  "iat": 1706950000,
  "exp": 1707036400
}

Signature:
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  SECRET_KEY
)
```

### **JWT Filter (Request Interceptor)**

#### **Class: JwtFilter.java** (`KumbhConnect/src/main/java/com/kumbhconnect/api/config/JwtFilter.java`)

```java
@Component
public class JwtFilter extends OncePerRequestFilter {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
        HttpServletRequest request, 
        HttpServletResponse response, 
        FilterChain chain
    ) throws ServletException, IOException {
        
        // 1. Extract token from Authorization header
        String authHeader = request.getHeader("Authorization");
        String token = null;
        String email = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7); // Remove "Bearer " prefix
            email = jwtUtil.extractEmail(token);
        }

        // 2. Validate token and set authentication
        if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            
            UserDetails userDetails = userDetailsService.loadUserByUsername(email);
            
            if (jwtUtil.validateToken(token, email)) {
                // Create authentication object
                UsernamePasswordAuthenticationToken authToken = 
                    new UsernamePasswordAuthenticationToken(
                        userDetails, 
                        null, 
                        userDetails.getAuthorities()
                    );
                
                // Set authentication in security context
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        
        // 3. Continue filter chain
        chain.doFilter(request, response);
    }
}
```

**How JWT Filter Works:**
```
Every API Request
    ↓
1. Extract "Authorization" header
   Example: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    ↓
2. Remove "Bearer " prefix to get token
    ↓
3. Extract email from token
    ↓
4. Load user details from database
    ↓
5. Validate token (signature + expiry)
    ↓
6. If valid: Set authentication in SecurityContext
    ↓
7. Request proceeds to controller
    ↓
8. If invalid: Return 401 Unauthorized
```

### **Frontend Token Management**

#### **Axios Interceptor** (`apiService.js`)

```javascript
// Add token to every request
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle 401 errors (token expired)
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
```

---

## 🔒 5. SESSION MANAGEMENT

### **Strategy: STATELESS (No Server Sessions)**

#### **Security Configuration** (`SecurityConfig.java`)

```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .csrf(csrf -> csrf.disable())
        
        // STATELESS session management
        .sessionManagement(session -> 
            session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
        )
        
        .authorizeHttpRequests(auth -> auth
            // Public endpoints
            .requestMatchers("/api/auth/**").permitAll()
            
            // Admin-only endpoints
            .requestMatchers(POST, "/api/products/**").hasRole("ADMIN")
            
            // Authenticated endpoints
            .anyRequest().authenticated()
        )
        
        // Add JWT filter before Spring Security filter
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
    
    return http.build();
}
```

**Session Management Flow:**
```
Traditional Session (NOT USED):
- Server stores session data
- Session ID sent via cookie
- Server memory usage increases

JWT Session (USED):
- No server-side storage
- Token contains all user info
- Stateless and scalable
- Token stored in localStorage
```

**Token Lifecycle:**
```
1. Login Success
   ↓
   Backend generates JWT (24-hour expiry)
   ↓
   Frontend stores in localStorage

2. Every API Call
   ↓
   Frontend sends token in header
   ↓
   Backend validates token
   ↓
   If valid: Process request
   If invalid: Return 401

3. Token Expiry
   ↓
   After 24 hours, token becomes invalid
   ↓
   Next API call returns 401
   ↓
   Frontend redirects to login

4. Logout
   ↓
   Frontend removes token from localStorage
   ↓
   User redirected to login
```

### **AuthContext (Frontend Session)**

#### **File: AuthContext.jsx** (`Frontend/Tryfront/src/context/AuthContext.jsx`)

```javascript
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in on app load
        const currentUser = authService.getCurrentUser();
        const token = localStorage.getItem('token');

        if (currentUser && token) {
            // Validate token expiry
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                const expiry = payload.exp * 1000;
                
                if (Date.now() >= expiry) {
                    // Token expired
                    logout();
                } else {
                    setUser(currentUser);
                }
            } catch (e) {
                logout();
            }
        }
        
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const result = await authService.login(email, password);
        if (result.success) {
            setUser(result.user);
        }
        return result;
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
```

---

## 💳 6. RAZORPAY PAYMENT INTEGRATION

### **Frontend Implementation**

#### **Page: Checkout.jsx** (`Frontend/Tryfront/src/pages/Checkout.jsx`)

```javascript
const handlePlaceOrder = async () => {
    // 1. Validate form
    if (!validateForm()) return;

    setLoading(true);

    try {
        // 2. Load Razorpay script
        if (!window.Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            document.body.appendChild(script);
            await new Promise((resolve) => { script.onload = resolve; });
        }

        // 3. Configure Razorpay options
        const options = {
            key: 'rzp_test_RyvryxzVfK0Oi9', // Razorpay Test Key
            amount: totalAmount * 100, // Amount in paise (₹100 = 10000 paise)
            currency: 'INR',
            name: 'KumbhConnect',
            description: 'Sacred Items Purchase',
            
            // Success handler
            handler: async function (response) {
                console.log('Payment successful:', response.razorpay_payment_id);
                
                // 4. Create order in backend
                const orderResult = await apiService.placeOrder(user.userId);
                
                if (orderResult.success) {
                    setCurrentOrderId(orderResult.data?.id);
                    
                    // 5. Clear cart
                    await clearCart();
                    
                    // 6. Show success message
                    setSuccess(true);
                    
                    // 7. Redirect to orders page
                    setTimeout(() => {
                        navigate('/dashboard/devotee/orders');
                    }, 3000);
                } else {
                    setError('Order creation failed after payment');
                }
            },
            
            // Prefill customer details
            prefill: {
                name: formData.fullName,
                email: formData.email,
                contact: formData.mobileNumber
            },
            
            // Theme
            theme: {
                color: '#1E3A8A'
            },
            
            // Modal dismiss handler
            modal: {
                ondismiss: () => {
                    setLoading(false);
                }
            }
        };

        // 8. Open Razorpay payment modal
        const rzp = new window.Razorpay(options);
        rzp.open();

    } catch (err) {
        setError('Payment initialization failed');
        setLoading(false);
    }
};
```

**Razorpay Flow:**
```
1. User clicks "Pay & Finalize"
   ↓
2. Form validation (email, mobile, address, etc.)
   ↓
3. Razorpay script loaded dynamically
   ↓
4. Razorpay modal opens with payment options:
   - Credit/Debit Card
   - Net Banking
   - UPI
   - Wallets
   ↓
5. User completes payment
   ↓
6. Razorpay calls handler() function
   ↓
7. Backend API called: POST /api/orders/place/{userId}
   ↓
8. Order created, cart cleared
   ↓
9. Success message shown
   ↓
10. Redirect to orders page
```

### **Backend Order Creation**

#### **Controller: OrderController.java**

```java
@PostMapping("/place/{userId}")
public ResponseEntity<?> placeOrder(@PathVariable Long userId) {
    
    // 1. Get user's cart
    List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
    
    if (cartItems.isEmpty()) {
        return ResponseEntity.badRequest().body("Cart is empty");
    }

    // 2. Calculate total amount
    double totalAmount = cartItems.stream()
        .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
        .sum();

    // 3. Create order
    Order order = new Order();
    order.setUserId(userId);
    order.setTotalAmount(totalAmount);
    order.setStatus("PENDING");
    order.setCreatedAt(LocalDateTime.now());
    
    Order savedOrder = orderRepository.save(order);

    // 4. Create order items
    List<OrderItem> orderItems = cartItems.stream()
        .map(cartItem -> {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrderId(savedOrder.getId());
            orderItem.setProductId(cartItem.getProduct().getId());
            orderItem.setProductName(cartItem.getProduct().getName());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getProduct().getPrice());
            return orderItem;
        })
        .collect(Collectors.toList());
    
    orderItemRepository.saveAll(orderItems);

    // 5. Clear cart
    cartItemRepository.deleteAll(cartItems);

    // 6. Return order details
    return ResponseEntity.ok(savedOrder);
}
```

---

## 📊 COMPLETE FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│                    REGISTRATION FLOW                         │
└─────────────────────────────────────────────────────────────┘
Register.jsx → authService.js → POST /api/auth/register
                                        ↓
                                 AuthController.java
                                        ↓
                            Check email exists?
                                   ↙        ↘
                              YES: Error   NO: Continue
                                                ↓
                                    Hash password (BCrypt)
                                                ↓
                                    Save to database
                                                ↓
                                    Role = ADMIN/AUTHORITY?
                                   ↙                    ↘
                              YES                       NO
                               ↓                         ↓
                    Generate OTP (OTPUtil)        Auto-verify
                               ↓                         ↓
                    Send Email (EmailUtil)         Return success
                               ↓
                    VerifyOTP.jsx
                               ↓
                    POST /api/auth/verify-otp
                               ↓
                    Validate OTP
                               ↓
                    Set user.verified = true
                               ↓
                    Return success

┌─────────────────────────────────────────────────────────────┐
│                       LOGIN FLOW                             │
└─────────────────────────────────────────────────────────────┘
Login.jsx → authService.js → POST /api/auth/login
                                     ↓
                              AuthController.java
                                     ↓
                         AuthenticationManager.authenticate()
                                     ↓
                         Load user from database
                                     ↓
                         Check user.verified?
                            ↙              ↘
                       NO: Error        YES: Continue
                                             ↓
                                Generate JWT (JwtUtil)
                                             ↓
                                Return token + user data
                                             ↓
                            Store in localStorage
                                             ↓
                            Update AuthContext
                                             ↓
                            Redirect based on role

┌─────────────────────────────────────────────────────────────┐
│                    PROTECTED API CALL                        │
└─────────────────────────────────────────────────────────────┘
Frontend makes API call
         ↓
Axios interceptor adds token to header
         ↓
Request sent to backend
         ↓
JwtFilter intercepts request
         ↓
Extract token from "Authorization" header
         ↓
Validate token (JwtUtil)
    ↙           ↘
Invalid      Valid
   ↓            ↓
401 Error   Set authentication in SecurityContext
               ↓
         Request proceeds to controller
               ↓
         Controller processes request
               ↓
         Return response

┌─────────────────────────────────────────────────────────────┐
│                    PAYMENT FLOW                              │
└─────────────────────────────────────────────────────────────┘
Checkout.jsx
     ↓
User fills delivery form
     ↓
Validate form (email, mobile, ZIP, etc.)
     ↓
Click "Pay & Finalize"
     ↓
Load Razorpay script
     ↓
Open Razorpay modal
     ↓
User completes payment
     ↓
Razorpay success handler called
     ↓
POST /api/orders/place/{userId}
     ↓
OrderController.java
     ↓
Get cart items
     ↓
Calculate total
     ↓
Create order
     ↓
Create order items
     ↓
Clear cart
     ↓
Return order details
     ↓
Frontend shows success
     ↓
Redirect to orders page
```

---

## 🎯 KEY POINTS FOR EVALUATION

### **1. Registration**
- ✅ Client-side validation (email format, mobile 10 digits, password match)
- ✅ Server-side validation using Bean Validation
- ✅ Password hashing with BCrypt
- ✅ Role-based OTP verification (ADMIN/AUTHORITY only)
- ✅ Email sent via Gmail SMTP

### **2. Email OTP**
- ✅ 6-digit random OTP generation
- ✅ 10-minute expiry time
- ✅ HTML email template
- ✅ OTP validation and removal after use

### **3. Login**
- ✅ Spring Security authentication
- ✅ JWT token generation with 24-hour expiry
- ✅ Token contains: email, role, userId
- ✅ Role-based dashboard redirect

### **4. JWT & Session**
- ✅ Stateless authentication (no server sessions)
- ✅ Token stored in localStorage
- ✅ JWT filter validates every request
- ✅ Automatic logout on token expiry
- ✅ Role-based access control

### **5. Razorpay**
- ✅ Dynamic script loading
- ✅ Test mode integration
- ✅ Multiple payment options
- ✅ Success handler creates order
- ✅ Cart cleared after successful payment

---

**Developed by: [Your Name]**  
**Project: KumbhConnect - CDAC Final Project**  
**Date: February 2026**
