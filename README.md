SheMarket – AI-Powered Women Skills Marketplace
Project Overview

SheMarket is a complete AI-powered e-commerce platform designed specifically to empower women entrepreneurs by providing them with an online marketplace to showcase and sell their products and services.

Women with skills such as:

Baking
Cooking
Stitching
Handicrafts
Handmade products
Jewelry making
Home décor
Art and painting
Beauty products
Clothing design
Custom embroidery
Other creative skills

can register as sellers and manage their online stores.

Customers can browse products, place orders, track deliveries, receive AI-powered recommendations, and communicate through intelligent chat assistance.

The system provides a Daraz/Amazon-like experience while being tailored toward women-owned businesses.

Objectives

The major objectives of this project are:

Support women entrepreneurship
Provide a complete online marketplace
Integrate AI chatbot and intelligent agents
Implement digital marketing and SEO techniques
Provide analytics and business insights
Create a scalable e-commerce architecture
Technology Stack
Frontend
React.js / Next.js
HTML5
CSS3
Tailwind CSS
JavaScript
Backend
Node.js
Express.js
Database
MongoDB

Collections:

Users
Sellers
Products
Orders
Cart
Reviews
Wishlist
Analytics
Coupons
Categories
Authentication
JWT Authentication
Role-based authorization
Google Authentication
Email verification
AI Technologies
OpenAI API
Recommendation System
NLP chatbot
AI agent automation
Payment Integration

Sandbox Deployment:

Stripe Sandbox
or
PayPal Sandbox
Maps and Location Services
Google Maps API
GeoLocation API
User Roles

System contains three user roles:

1. Customer

Can:

Register
Login
Browse products
Search products
View products
Add to cart
Add to wishlist
Checkout
Place order
Track order
Leave reviews
View recommendations
2. Seller (Women Entrepreneur)

Can:

Register as seller
Create profile
Update profile
Delete profile
Add products
Update products
Delete products
Upload product images
Add product descriptions
Manage inventory
View sales analytics
View order information

3. Admin

Can:

Manage users
Manage sellers
Manage products
Manage orders
Manage SEO
Manage chatbot settings
View analytics
Monitor system
Functional Requirements
User Authentication

Features:

Sign Up

Fields:

Name
Email
Password
Phone Number
Address

Login

Features:

Email authentication
Password encryption
Forgot password
OTP verification
Seller Features
Seller Profile Management

Seller can:

Create Profile

Fields:

Name
Profile Image
Business Name
Skills
Contact Information
Address
About Section
Update Profile
Delete Profile
Product Management (CRUD)

Seller can:

Add Product

Fields:

Product Name
Category
Product Images
Description
Price
Stock
Tags
Weight
Delivery Information
SEO Metadata
Update Product
Delete Product
View Products
Product Description Features

Each product supports:

Detailed descriptions
Rich text formatting
Product images
Product specifications
Ratings
Reviews
Related products
Tags
SEO metadata
Product Discovery and Search
AI Natural Language Search

Examples:

Show me handmade bags under $20
Show baking products near me
Show highly rated handmade jewelry

Features:

Smart Filters
Price
Category
Ratings
Seller
Location
Product type
Smart Suggestions
Autocomplete
Trending searches
Search history
AI Product Recommendation System

Recommendations based on:

User Behavior
Viewed products
Click history
Search history
Purchase History
Previous orders
Trending Products
Most purchased products
Rule Based Recommendations

Examples:

Customers who bought:

Handmade cake

also bought:

Cake decoration kit
Shopping Cart System

Customer can:

Add products
Remove products
Update quantity
Save for later
Apply coupon codes
Checkout System

Features:

Address Selection
Delivery Charge Calculation

Delivery cost automatically calculated using:

Distance
City
Product weight
Delivery method

Formula:

Delivery Charge = Base Cost + Distance Cost + Weight Cost

Order Management System

Customer can:

Place order
View orders
Cancel order
Track order
Real-Time Order Tracking

Tracking timeline:

Order Placed

↓

Processing

↓

Packed

↓

Shipped

↓

Out for Delivery

↓

Delivered

AI Chatbot and Intelligent Agent

Integrated chatbot features:

FAQ Automation

Answers:

Shipping policies
Return policies
Payment methods
Refund information
Cart Assistance

Can:

Add products via chat
Remove products
Apply coupons

Example:

User:

Add handmade earrings to cart

Bot:

Product added successfully

Order Tracking

User:

Where is my order?

Bot:

Your order is currently shipped and expected in 2 days.

Personalized Shopping Assistance

Examples:

User:

Suggest gifts for mothers

Bot:

Recommended products:

Handmade jewelry
Custom cakes
Handmade decoration pieces
Admin Dashboard

Admin Dashboard includes:

Authentication and Authorization

Admin login system

Features:

Secure login
Access control
JWT authentication
Dashboard Analytics

Analytics include:

Sales Analytics
Total revenue
Monthly revenue
Daily revenue
Product Analytics
Top selling products
Low stock products
Product performance
User Analytics
Active users
New registrations
Customer retention
Seller Analytics
Seller performance
Best performing sellers
Traffic Analytics
Visitors
Bounce rate
Conversion rate
Dashboard Charts

Visualizations:

Pie charts
Line charts
Bar charts
Heat maps
SEO Management System

Admin should be able to modify:

Product SEO

Fields:

Meta title
Meta description
Keywords
Product URL slug
Website SEO

Features:

Sitemap generation
Robots.txt
Open Graph tags
Structured data
Canonical URLs
SEO friendly URLs
Breadcrumb navigation
Mobile optimization
Image optimization
Page speed optimization
Schema markup
Google indexing support
Marketing Features
Email Marketing

Features:

Promotional emails
Newsletters
Product updates
Coupon Management

Admin can:

Create coupons
Set expiry date
Percentage discounts
Promotional Campaigns

Features:

Flash sales
Seasonal sales
Featured products
Non Functional Requirements
Performance
Fast page loading
API response under 2 seconds
Security
Password hashing
JWT security
Input validation
XSS protection
SQL injection prevention
Scalability
Modular architecture
Cloud deployment support
Availability

System uptime:

99.9%

Database Schema
Users
UserID
Name
Email
Password
Role
Sellers
SellerID
BusinessName
Skills
ContactInfo
Products
ProductID
Name
Description
Price
Stock
Images
Orders
OrderID
UserID
ProductID
DeliveryStatus
Reviews
ReviewID
UserID
ProductID
Rating
Future Enhancements
Voice-based shopping assistant
Multilingual support
AI image search
AR product visualization
Social media integration
Live seller streaming
AI sales forecasting
Expected Outcome

The system will provide:

A complete online marketplace
Women empowerment through digital entrepreneurship
AI-powered customer assistance
Better shopping experience
Advanced SEO and marketing capabilities
Real-time analytics and insights
Conclusion

SheMarket aims to create a smart marketplace where women can convert their skills into business opportunities through technology, AI, and modern digital marketing techniques while providing a complete Daraz/Amazon-like e-commerce experience.

AI Shopping Agent (Advanced Conversational Assistant)

The system integrates a fully functional AI-powered shopping assistant that provides real-time support and personalized shopping experiences throughout the customer journey.

The AI agent will understand natural language and respond intelligently to customer queries related to products, orders, payments, shipping, recommendations, and website navigation.

AI Agent Capabilities
1. Intelligent Product Search

Users can ask naturally:

Examples:

Show me handmade cakes under Rs. 3000
Find blue stitched dresses under Rs. 5000
Suggest handmade gifts for birthdays
Show highly rated jewelry products

AI will:

Understand user intent
Filter products automatically
Return relevant products
Sort based on ratings and popularity
Suggest alternatives
2. Product Recommendation and Personal Shopping Assistant

The AI acts as a virtual shopping advisor.

Examples:

User:

"I need a gift for my mother"

AI:

Suggested products:

Handmade jewelry
Customized photo frame
Home décor products
Cakes and gift baskets

Recommendations generated using:

Browsing history
Purchase history
Wishlist items
Trending products
Similar user behavior
Seasonal trends
3. Product Details Assistant

The AI can provide complete product information.

Example:

User:

"Tell me about this product"

AI response:

Product name
Price
Discount
Seller details
Available colors
Sizes
Materials used
Reviews and ratings
Stock availability
Estimated delivery time
4. Product Comparison

Users can compare products using conversational commands.

Example:

User:

Compare these two bags

AI response:

Feature	Product A	Product B
Price	Rs.2500	Rs.3000
Rating	4.5	4.7
Material	Leather	Cotton
Delivery	2 Days	3 Days
5. Smart Cart Management

Users can manage carts directly through chat.

Examples:

Add handmade earrings to cart
Remove shoes from cart
Increase quantity to 3
Apply coupon code SAVE20

AI actions:

Add products
Remove products
Update quantity
Apply discounts
Suggest complementary products
6. Checkout Assistance

AI helps users during purchasing.

Functions:

Select delivery method
Suggest payment methods
Verify address information
Calculate delivery charges
Estimate delivery time

Example:

User:

"How much delivery charge for Lahore?"

AI:

Delivery charges:

Base cost = Rs.100
Distance cost = Rs.50

Total delivery:

Rs.150

Estimated delivery:

2–3 days

7. Order Tracking Assistant

Examples:

User:

Where is my order?

AI:

Order Status:

✓ Order placed

✓ Processing

✓ Packed

✓ Shipped

○ Out for delivery

Estimated arrival:

Tomorrow

8. Customer Support Automation

AI answers customer questions:

Topics:

Shipping information
Refund policy
Return policy
Payment methods
Seller information
Contact support
9. Website Navigation Assistance

Examples:

User:

Where can I find handmade jewelry?

AI:

Navigate to:

Products → Jewelry → Handmade Collection

10. Multilingual Support

AI supports:

English
Urdu
Roman Urdu

Example:

User:

"Mujhe handmade birthday gifts dikhain"

AI:

Shows relevant products.

11. Personalized Notifications

AI automatically sends:

Order updates
Discount alerts
Flash sale notifications
Cart reminders
Product restock alerts
12. Context-Aware Conversations

The AI remembers ongoing conversations.

Example:

User:

Show dresses under Rs.5000

AI shows results

User:

Only red color

AI understands previous context and updates results automatically.

AI Technologies

Technologies used:

Natural Language Processing (NLP)
Machine Learning
Recommendation Algorithms
Vector Search
OpenAI API
Context Memory System
Expected AI Outcome

The AI assistant will behave as a complete virtual shopping agent capable of:

Understanding human language
Handling customer support
Recommending products
Managing shopping tasks
Assisting in purchases
Improving user experience

---

# Website Performance + SEO Optimization Guide using PageSpeed Insights

## Objective
Monitor website performance using Google PageSpeed Insights and improve speed, SEO score, and user experience through step-by-step optimization.

### Step 1: Open PageSpeed Insights
1. Open browser.
2. Visit: [Google PageSpeed Insights](https://pagespeed.web.dev/)
3. Enter your website URL. Example: `https://yourwebsite.com`
4. Click **Analyze**.

PageSpeed will generate reports for:
- Performance
- Accessibility
- Best Practices
- SEO

### Step 2: Understand Performance Metrics
After analysis, check the following key metrics:

#### A. First Contentful Paint (FCP)
Shows how fast the first content appears.
- **Recommended**: Less than 1.8 seconds
- **If high**:
  - Compress images
  - Reduce CSS size
  - Remove unnecessary JavaScript

#### B. Largest Contentful Paint (LCP)
Shows loading time of the largest element.
- **Recommended**: Less than 2.5 seconds
- **Improve by**:
  - Using optimized images
  - Enabling caching
  - Using CDN

#### C. Speed Index
Measures how quickly content becomes visible.
- **Recommended**: Less than 3.4 seconds
- **Improve by**:
  - Reducing large files
  - Lazy loading images

#### D. Total Blocking Time (TBT)
Shows how long the page becomes unresponsive.
- **Recommended**: Less than 200ms
- **Improve by**:
  - Splitting large JavaScript files
  - Removing unnecessary libraries

#### E. Cumulative Layout Shift (CLS)
Measures page movement while loading.
- **Recommended**: Less than 0.1
- **Improve by**:
  - Defining image sizes
  - Avoiding sudden content insertion

---

### Step 3: Improve Website Performance

#### Image Optimization
Large images slow down websites.
1. Convert images to modern formats like **WebP**.
2. Compress images using tools like [TinyPNG](https://tinypng.com/).
3. Enable lazy loading:
   ```html
   <img src="product.jpg" loading="lazy">
   ```

#### Minify CSS and JavaScript
Remove extra spaces and unused code.
1. Minify CSS
2. Minify JavaScript using minification tools.

#### Enable Browser Caching
Caching stores files locally.
- **Benefits**: Faster repeat visits, reduced server load.
- **Example configuration**:
  ```apache
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 month"
  ```

#### Reduce Server Response Time
- **Target**: Less than 200ms
- **Steps**:
  - Upgrade hosting if needed
  - Optimize database queries
  - Use CDN

#### Use CDN
CDN delivers content from nearby servers (e.g. Cloudflare, AWS CloudFront).
- **Benefits**: Faster loading, reduced server load.

---

### Step 4: Improve SEO Score
SEO helps search engines rank your website.

#### Add Proper Meta Title
- **Bad**: `<title>Home</title>`
- **Good**: `<title>Women Handmade Products Store</title>`

#### Add Meta Description
- **Example**:
  ```html
  <meta name="description" content="Buy handmade crafts, bakery items, stitched products and unique female entrepreneur products.">
  ```

#### Add Keywords Naturally
Use keywords in Title, Description, Headings, and Product descriptions.
- **Bad**: `Shoes shoes shoes shoes shoes`
- **Good**: `Comfortable handmade women's shoes designed for daily use.`

#### Use Heading Structure Properly
- **Correct**:
  - `<h1>Main title</h1>`
  - `<h2>Category</h2>`
  - `<h3>Subcategory</h3>`
- **Wrong**:
  - `<h3>Main title</h3>`
  - `<h1>Subcategory</h1>`

#### Add Alt Text to Images
- **Bad**: `<img src="cake.jpg">`
- **Good**: `<img src="cake.jpg" alt="Chocolate birthday cake">`

#### Mobile Optimization
Most users use mobile devices. Ensure responsive design, flexible layouts, and proper touch target sizes.
- **Example**:
  ```css
  @media(max-width:768px) {
      .container {
          width: 100%;
      }
  }
  ```

#### Improve Internal Linking
- **Example Flow**: Product Page → Related Products → Category Page
- **Benefits**: Better navigation, better SEO ranking.

---

### Step 5: Recheck Performance
After applying improvements:
1. Open PageSpeed Insights again.
2. Re-analyze your website.
3. Compare scores.

#### Expected Improvements:
| Metric | Before | After |
| :--- | :---: | :---: |
| **Performance** | 50–60 | 85–95 |
| **SEO** | 60–70 | 90–100 |
| **Accessibility** | 70–80 | 90–100 |

---

### Step 6: Continuous Monitoring
Check website every week against this checklist:
- [x] Broken links
- [x] Slow pages
- [x] Image sizes
- [x] SEO score
- [x] Mobile responsiveness
- [x] Loading time
- [x] Console errors

---

### Additional AI-based Suggestions for Your Dashboard
Your dashboard can also automatically suggest improvements:

#### Performance AI Agent
If page speed is slow:
- **Suggestion**: *Large images detected. Compress images and enable lazy loading.*

#### SEO AI Agent
If SEO score drops:
- **Suggestion**: *Product descriptions are too short. Add keywords and detailed descriptions.*

#### Analytics AI Agent
If Views ↑ and Sales ↓:
- **Suggestion**: *High traffic but low conversion rate. Improve pricing, images, or call-to-action buttons.*

#### Organic Traffic AI Agent
If Organic hits are high but sales are low:
- **Suggestion**: *Visitors are finding products but not buying. Improve product trust signals: Better images, Reviews, Ratings, Discounts*

A slug is the readable part of a URL that identifies a specific page, product, or item.

Example without slugs:

shemarket.vercel.app/product?id=123

This works, but it's not very clean.

With slugs:

shemarket.vercel.app/product/handmade-white-dress

or

shemarket.vercel.app/artisan/sarah-crafts

The part:

handmade-white-dress

is the slug.

Why teachers care about slugs

1. Better SEO
Google understands:

/product/chocolate-birthday-cake

better than:

/123

2. User-friendly URLs

Bad:

shemarket.vercel.app/item/9834

Good:

shemarket.vercel.app/item/handmade-macrame-wall-hanging

3. Professional website structure

E-commerce sites normally use slugs.

Examples:

shemarket.com/products/white-embroidered-dress

shemarket.com/artisans/crafty-hands

shemarket.com/category/baked-goods

Since you're using React Native/Expo Router (from your project history), routes often look like:

Folder structure:

app/
   product/
      [slug].jsx

Then navigate like:

router.push(`/product/${product.slug}`)

Example product data:

{
   id: 1,
   name: "White Embroidered Dress",
   slug: "white-embroidered-dress"
}

Then clicking the product opens:

shemarket.vercel.app/product/white-embroidered-dress

For your SHEMARKET project, likely places where slugs should exist:

Product pages
Artisan profiles
Categories
Blog/articles (if any) a



If your AI bot currently does:

User: Suggest a handmade gift
AI: Here are some gift ideas...

that is only a chatbot.

But adding blogs/articles knowledge means the AI can use stored content and answer based on it.

Example blog data:

"5 Tips for Choosing Handmade Gifts"

"How to Preserve Homemade Cakes"

"Benefits of Supporting Women Entrepreneurs"

"Trending Handmade Jewelry in 2026"

Then:

User: How should I preserve homemade cakes?

AI:
According to our article,
keep cakes refrigerated between...

So the AI becomes:

Chatbot + Knowledge Base

instead of only:

Simple chatbot

For an ecommerce/marketing semester project, teachers sometimes expect:

AI Bot Features

✅ Product recommendations
✅ FAQs
✅ Shopping assistance
✅ Order help
✅ Blog/article suggestions
✅ Search assistance

Example in SHEMARKET:

User:
How do I choose handmade jewelry?

AI:
I found a guide:
"5 Things to Check Before Buying Handmade Jewelry"

Or:

User:
I want skincare gift ideas

AI:
Based on our blog "Top Handmade Self-Care Gifts",
here are suggestions...

The good part is: you do not need hundreds of blogs for a semester project. Even 5–10 manually created articles stored in your database can make the AI feel intelligent and satisfy that requirement.

It also aligns very well with your SHEMARKET theme because you can add:

Artisan success stories
Handmade product guides
Fashion tips
Baking tips
Gift suggestions
Women entrepreneur stories
Marketplace news

That makes the AI feel like a real shopping assistant instead of just a question-answer bot 😊