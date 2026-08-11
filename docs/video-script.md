# Mini ERP + CRM Video Demonstration Script

**Tips for recording:**
- Keep it under 5 minutes so they don't get bored.
- Don't rush; speak clearly and calmly.
- You can use a free tool like **Loom** or **OBS Studio** to record your screen and microphone.

---

### 1. Introduction (0:00 - 0:30)
**What to do on screen:** Start with your GitHub repository open, then switch to the live AWS website login page.
**What to say:**
> "Hello, my name is Krish. Today I’ll be demonstrating my submission for the Mini ERP and CRM Operations Portal case study. 
> 
> To go above and beyond the basic requirements, I have fully dockerized this application and deployed it live on an AWS EC2 instance. The frontend is built with React and TailwindCSS for a responsive, modern UI, and the backend is built with Node.js, Express, and PostgreSQL."

### 2. Authentication and Roles (0:30 - 1:00)
**What to do on screen:** Show the login screen. Log in using the Admin credentials. 
**What to say:**
> "The system uses JWT-based authentication with Role-Based Access Control. We have four distinct roles: Admin, Sales, Warehouse, and Accounts. 
> 
> I will log in right now as an Admin, which gives me access to all modules in the system. Upon logging in, we are greeted by the Dashboard which gives a high-level overview of our business metrics."

### 3. Customer CRM Module (1:00 - 1:45)
**What to do on screen:** Click on the "Customers" tab in the sidebar. Click the "+ Add customer" button (or the one in the top bar) to show the modal, then close it. Click on an existing customer to view their details.
**What to say:**
> "Moving to the CRM module, we have a complete customer management section. Here we can search for customers, filter them by status or type, and add new customers. 
> 
> If we click on an existing customer, we enter their Detail Page. Here, we can view their GST number, business name, and address. We also have a dedicated section for Follow-up notes, allowing sales reps to log their interactions and set future follow-up dates."

### 4. Product and Inventory Module (1:45 - 2:30)
**What to do on screen:** Click on the "Inventory" (or Products) tab in the sidebar. Show the list of products. Click to show the stock movement log if you have a button for it, or just explain it.
**What to say:**
> "Next is the Inventory Module. This handles all our product SKUs, categories, unit prices, and warehouse locations. 
> 
> Crucially, the system tracks the Minimum Stock Alert quantity. Any time stock is adjusted—whether manually or through a sales challan—a stock movement log is generated in the database. This log records the exact quantity changed, whether it was an IN or OUT movement, the reason, and the timestamp for strict auditing."

### 5. Sales Challan Flow & Business Logic (2:30 - 3:30)
**What to do on screen:** Click on the "Challans" tab. Click "Create Challan". Select a customer and add a product. Show what happens if you try to add more quantity than what is in stock (if you have the error popup). Save it as "Confirmed".
**What to say:**
> "Finally, let's look at the core business logic: The Sales Challan flow. 
> 
> A sales user can select a customer and add multiple products to the challan. The backend performs strict validation here: if I try to dispatch more quantity than we currently have in stock, the API will block it and return a proper error message, ensuring stock never goes negative. 
> 
> When I save this challan as 'Confirmed', it stores a static snapshot of the products so historical data isn't corrupted, and it automatically triggers a database transaction to reduce the current stock in the inventory module."

### 6. Conclusion (3:30 - 4:00)
**What to do on screen:** Click back to the Dashboard or show the Postman collection briefly.
**What to say:**
> "All of these frontend actions are powered by clean REST APIs that include input validation, proper HTTP status codes, and error handling. I have also included a fully documented Postman collection in my submission so you can test the APIs directly.
> 
> The complete setup instructions, environment variable configurations, and AWS deployment steps are documented in the README. Thank you for your time and for reviewing my application!"
