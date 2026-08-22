BANK MANAGEMENT SYSTEM
=====================

A comprehensive banking system with features for both users and administrators.

FEATURES
--------

USER FEATURES:
1. Account Registration
   - Create new bank account with details
   - Minimum initial deposit: ₹1000

2. User Login
   - Secure login with account number and password

3. Account Dashboard
   - View account information
   - Check current balance
   - View transaction history

4. Banking Operations
   - Deposit money
   - Withdraw money (with minimum balance check)
   - Transfer money to other accounts

5. Financial Services
   - Apply for loans (Home, Car, Education, Personal)
   - Apply for credit cards (Gold, Platinum, Diamond)
   - Check application status

ADMIN FEATURES:
1. Admin Login
   - Secure admin access with password

2. Dashboard
   - View bank statistics
   - See all users and their details
   - View all transactions

3. Application Management
   - View pending loan applications
   - Approve/reject loans
   - View pending credit card applications
   - Approve/reject credit cards

4. Transaction Management
   - Reverse transactions if needed
   - Monitor all bank transactions

5. User Management
   - View all registered users
   - Monitor user activities

TECHNOLOGY STACK
----------------
Frontend:
- HTML5
- CSS3 with modern features (Flexbox, Grid, Animations)
- JavaScript (ES6+)
- Font Awesome Icons
- SweetAlert2 for notifications

Backend:
- C++ with WebAssembly (Emscripten)
- Data Structures:
  * Linked List for user management
  * Arrays for storing transactions
  * Structs for data organization
  * Stack for recent transactions
  * Queue for pending applications
  * Binary Tree for user categorization
  * Graph for transaction relationships

MINIMUM REQUIREMENTS
--------------------
1. Minimum Balance for Account: ₹1000
2. Minimum Balance for Loan Eligibility: ₹5000
3. Minimum Balance for Credit Card: ₹10,000

INSTALLATION
------------
1. Clone or download all files into a directory
2. Compile the C++ code to WebAssembly using Emscripten:
   emcc bank.cpp -o bank.js -s WASM=1 -s EXPORTED_FUNCTIONS="['_registerUserJS', '_loginJS', '_adminLoginJS', '_depositJS', '_withdrawJS', '_transferJS', '_applyForLoanJS', '_applyForCreditCardJS', '_getUserTransactionsJS', '_getUserLoansJS', '_getUserCreditCardsJS', '_getPendingLoansJS', '_getPendingCreditCardsJS', '_approveLoanJS', '_rejectLoanJS', '_approveCreditCardJS', '_rejectCreditCardJS', '_reverseTransactionJS', '_getAllUsersJS', '_getAllTransactionsJS', '_getBankStatsJS']" -s EXPORTED_RUNTIME_METHODS="['cwrap', 'UTF8ToString']" -s ALLOW_MEMORY_GROWTH=1

3. Open index.html in a modern web browser

HOW TO USE
----------
1. First Time:
   - Open index.html
   - Register a new account
   - Or use demo account: 1001/password123

2. As User:
   - Login with credentials
   - Access dashboard for banking operations
   - Apply for loans and credit cards

3. As Admin:
   - Navigate to Admin section
   - Login with password: admin123
   - Manage applications and transactions

SECURITY FEATURES
-----------------
1. Password protection for user accounts
2. Admin password for administrative access
3. Minimum balance checks for transactions
4. Transaction reversal capability
5. Secure data structures

FUTURE ENHANCEMENTS
-------------------
1. Two-factor authentication
2. Email/SMS notifications
3. Advanced loan EMI calculator
4. Credit score system
5. Mobile app integration
6. Advanced reporting and analytics

DEMO ACCOUNTS
-------------
User Accounts:
1. Account: 1001, Password: password123
2. Account: 1002, Password: password123

Admin Account:
Password: admin123

NOTES
-----
- This is a demonstration system
- Data is stored in browser's localStorage
- In production, implement proper database backend
- Add SSL/TLS for secure communication
- Implement proper session management

For any issues or questions, please contact the development team.