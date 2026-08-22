// Global variables
let currentUser = null;
let isAdminLoggedIn = false;

// DOM Elements
const sections = {
    home: document.getElementById('homeSection'),
    login: document.getElementById('loginSection'),
    register: document.getElementById('registerSection'),
    dashboard: document.getElementById('dashboardSection'),
    admin: document.getElementById('adminSection')
};

const navButtons = {
    home: document.getElementById('homeBtn'),
    login: document.getElementById('loginBtn'),
    register: document.getElementById('registerBtn'),
    admin: document.getElementById('adminBtn')
};

const modal = document.getElementById('transactionModal');
const closeModal = document.querySelector('.close-modal');

// Initialize the application
function init() {
    console.log('Initializing Bank Management System...');
    
    // Setup localStorage
    setupLocalStorage();
    
    // Navigation event listeners
    navButtons.home.addEventListener('click', () => showSection('home'));
    navButtons.login.addEventListener('click', () => showSection('login'));
    navButtons.register.addEventListener('click', () => showSection('register'));
    navButtons.admin.addEventListener('click', () => showSection('admin'));
    
    // Form submissions
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('adminLoginBtn').addEventListener('click', handleAdminLogin);
    document.getElementById('adminLogoutBtn').addEventListener('click', handleAdminLogout);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Dashboard buttons
    document.getElementById('depositBtn').addEventListener('click', () => showTransactionModal('deposit'));
    document.getElementById('withdrawBtn').addEventListener('click', () => showTransactionModal('withdraw'));
    document.getElementById('transferBtn').addEventListener('click', () => showTransactionModal('transfer'));
    document.getElementById('applyLoanBtn').addEventListener('click', () => showTransactionModal('loan'));
    document.getElementById('loanStatusBtn').addEventListener('click', () => showLoanStatusModal());
    document.getElementById('applyCreditCardBtn').addEventListener('click', () => showTransactionModal('creditCard'));
    document.getElementById('cardStatusBtn').addEventListener('click', () => showCreditCardStatusModal());
    
    // Modal close
    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
    
    console.log('System initialized successfully');
}

// Setup localStorage with demo data
function setupLocalStorage() {
    // Check for data version to force clear old, buggy data structure
    if (localStorage.getItem('bankUsers') && localStorage.getItem('dataVersion') !== '1.1') {
        console.warn('Old bank data structure detected. Clearing localStorage for a fresh start.');
        localStorage.clear();
    }

    if (!localStorage.getItem('bankUsers')) {
        const demoUsers = {
            '1001': {
                name: 'John Doe',
                password: 'password123',
                address: '123 Main St',
                mobile: '9876543210',
                email: 'john@example.com',
                balance: 50000,
                transactions: [{
                    id: 'TXN' + Date.now(),
                    type: 'DEPOSIT',
                    amount: 50000,
                    date: new Date().toLocaleString(),
                    description: 'Initial Deposit'
                }],
                loans: [],
                creditCards: []
            },
            '1002': {
                name: 'Jane Smith',
                password: 'password456',
                address: '456 Oak Ave',
                mobile: '9123456780',
                email: 'jane@example.com',
                balance: 75000,
                transactions: [{
                    id: 'TXN' + Date.now() + '1',
                    type: 'DEPOSIT',
                    amount: 75000,
                    date: new Date().toLocaleString(),
                    description: 'Initial Deposit'
                }],
                loans: [],
                creditCards: []
            }
        };
        localStorage.setItem('bankUsers', JSON.stringify(demoUsers));
    }
    
    if (!localStorage.getItem('adminPassword')) {
        localStorage.setItem('adminPassword', 'admin123');
    }
    
    if (!localStorage.getItem('pendingLoans')) {
        localStorage.setItem('pendingLoans', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('pendingCreditCards')) {
        localStorage.setItem('pendingCreditCards', JSON.stringify([]));
    }
    
    // Mark the current data version
    localStorage.setItem('dataVersion', '1.1');
}

// Section navigation
function showSection(sectionName) {
    // Hide all sections
    Object.values(sections).forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    Object.values(navButtons).forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected section
    sections[sectionName].classList.add('active');
    
    // Prevent button error if the element is not found (e.g., if logged out and navigating home)
    if (navButtons[sectionName]) {
         navButtons[sectionName].classList.add('active');
    }
    
    // Clear login forms
    if (sectionName === 'login') {
        document.getElementById('loginForm').reset();
    } else if (sectionName === 'admin' && !isAdminLoggedIn) {
        document.getElementById('adminPassword').value = '';
    }
    
    // Ensures data is loaded when navigating to dashboard
    if (sectionName === 'dashboard' && currentUser) {
        loadDashboardData();
    }
    
    // If showing admin section and admin is logged in, load admin dashboard
    if (sectionName === 'admin' && isAdminLoggedIn) {
        loadAdminDashboard();
    }
}

// Handle user login
async function handleLogin(e) {
    e.preventDefault();
    
    const accountNumber = document.getElementById('loginAccountNumber').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    if (!accountNumber || !password) {
        showError('Please enter both account number and password');
        return;
    }
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[accountNumber];
    
    // Check if user exists AND password matches
    if (user && user.password === password) {
        // Set the global 'currentUser' object with the logged-in user's data
        currentUser = {
            accountNumber: accountNumber,
            name: user.name,
            balance: user.balance,
            address: user.address,
            mobile: user.mobile,
            email: user.email
        };
        
        console.log('Login successful for:', currentUser.accountNumber);
        showSuccess('Login successful! Welcome ' + currentUser.name);
        
        // Clear form
        document.getElementById('loginForm').reset();
        
        // Show dashboard (This calls loadDashboardData() via showSection)
        showSection('dashboard');
        
        // Explicitly call loadDashboardData() here for maximum reliability after login
        loadDashboardData();
        
    } else {
        console.log('Login failed for account:', accountNumber);
        showError('Invalid account number or password');
        document.getElementById('loginPassword').value = '';
    }
}

// Handle user registration
async function handleRegister(e) {
    e.preventDefault();
    
    const userData = {
        name: document.getElementById('regName').value.trim(),
        accountNumber: document.getElementById('regAccountNumber').value.trim(),
        password: document.getElementById('regPassword').value,
        address: document.getElementById('regAddress').value.trim(),
        mobile: document.getElementById('regMobile').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        initialDeposit: parseFloat(document.getElementById('regInitialDeposit').value)
    };
    
    // Validate inputs
    if (!userData.name || !userData.accountNumber || !userData.password) {
        showError('Please fill all required fields');
        return;
    }
    
    // Validate minimum deposit
    if (userData.initialDeposit < 1000) {
        showError('Minimum initial deposit is ₹1000');
        return;
    }
    
    // Check if account already exists
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    if (users[userData.accountNumber]) {
        showError('Account number already exists');
        return;
    }
    
    // Create new user
    users[userData.accountNumber] = {
        name: userData.name,
        password: userData.password,
        address: userData.address,
        mobile: userData.mobile,
        email: userData.email,
        balance: userData.initialDeposit,
        transactions: [{
            id: 'TXN' + Date.now(),
            type: 'DEPOSIT',
            amount: userData.initialDeposit,
            date: new Date().toLocaleString(),
            description: 'Initial Deposit'
        }],
        loans: [],
        creditCards: []
    };
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    showSuccess('Account created successfully! Account number: ' + userData.accountNumber);
    document.getElementById('registerForm').reset();
    showSection('login');
}

// Handle admin login
async function handleAdminLogin() {
    const password = document.getElementById('adminPassword').value;
    const adminPassword = localStorage.getItem('adminPassword') || 'admin123';
    
    if (password === adminPassword) {
        isAdminLoggedIn = true;
        showSuccess('Admin login successful!');
        
        // Show admin controls
        document.getElementById('adminLoginForm').style.display = 'none';
        document.getElementById('adminControls').style.display = 'flex';
        document.getElementById('adminDashboard').style.display = 'block';
        
        loadAdminDashboard();
    } else {
        showError('Invalid admin password');
        document.getElementById('adminPassword').value = '';
    }
}

// Handle admin logout
function handleAdminLogout() {
    isAdminLoggedIn = false;
    
    // Hide admin controls
    document.getElementById('adminLoginForm').style.display = 'flex'; // Show login form
    document.getElementById('adminControls').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'none';
    
    // Clear password field
    document.getElementById('adminPassword').value = '';
    
    showSuccess('Admin logged out successfully!');
    showSection('home');
}

// Handle logout
function handleLogout() {
    currentUser = null;
    showSection('home');
    showSuccess('Logged out successfully!');
}

// Load dashboard data
function loadDashboardData() {
    if (!currentUser) {
        console.error('No current user found!');
        // If no user is found, redirect to login for safety
        showSection('login'); 
        return;
    }
    
    console.log('Loading dashboard for:', currentUser.accountNumber);
    
    // Get FRESH user data from localStorage using the current account number
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    if (!user) {
        console.error('User not found in localStorage:', currentUser.accountNumber);
        showError('User data not found');
        return;
    }
    
    // Update current user object with latest data from storage
    currentUser.balance = user.balance;
    currentUser.name = user.name;
    currentUser.address = user.address;
    currentUser.mobile = user.mobile;
    currentUser.email = user.email;
    
    console.log('User data loaded:', currentUser);
    
    // 1. Update Account Information (User Data)
    document.getElementById('accountInfo').innerHTML = `
        <p><strong>Name:</strong> ${currentUser.name}</p>
        <p><strong>Account Number:</strong> ${currentUser.accountNumber}</p>
        <p><strong>Address:</strong> ${currentUser.address}</p>
        <p><strong>Mobile:</strong> ${currentUser.mobile}</p>
        <p><strong>Email:</strong> ${currentUser.email}</p>
    `;
    
    // 2. Update Balance Display
    document.getElementById('currentBalance').textContent = `₹${currentUser.balance.toFixed(2)}`;
    
    // 3. Load transaction history
    loadTransactionHistory();
}

// Load transaction history and clear previous data
function loadTransactionHistory() {
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    const historyDiv = document.getElementById('transactionHistory');
    historyDiv.innerHTML = ''; // Clear out old history (from previous user login)
    
    if (!user || !user.transactions || user.transactions.length === 0) {
        historyDiv.innerHTML = '<p class="no-data">No transactions found</p>';
        return;
    }
    
    console.log('Loading transactions:', user.transactions.length);
    
    // Show recent 10 transactions (newest first)
    const recentTransactions = [...user.transactions].reverse().slice(0, 10);
    
    recentTransactions.forEach(transaction => {
        const transactionDiv = document.createElement('div');
        transactionDiv.className = `transaction-item ${transaction.type.toLowerCase()}`;
        
        // *** CRITICAL FIX: Differentiate negative vs. positive transactions ***
        const isNegative = transaction.type === 'WITHDRAW' || 
                           transaction.type === 'TRANSFER_OUT';
        const amountClass = isNegative ? 'negative' : 'positive';
        
        // Display user-friendly type
        let displayType = transaction.type;
        if (displayType === 'TRANSFER_OUT') {
            displayType = 'TRANSFER (Sent)';
        } else if (displayType === 'TRANSFER_IN') {
            displayType = 'TRANSFER (Received)';
        }
        // *** END CRITICAL FIX ***
        
        transactionDiv.innerHTML = `
            <div>
                <div class="transaction-type">${displayType}</div>
                <div class="transaction-date">${transaction.date}</div>
                <div class="transaction-description">${transaction.description || ''}</div>
            </div>
            <div class="transaction-amount ${amountClass}">
                ${isNegative ? '-' : '+'}₹${transaction.amount.toFixed(2)}
            </div>
        `;
        
        historyDiv.appendChild(transactionDiv);
    });
}

// Load admin dashboard
function loadAdminDashboard() {
    if (!isAdminLoggedIn) return;
    
    const adminDashboard = document.getElementById('adminDashboard');
    
    // Get all users
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const userList = Object.keys(users).map(accountNumber => ({
        accountNumber,
        name: users[accountNumber].name,
        balance: users[accountNumber].balance,
        address: users[accountNumber].address,
        mobile: users[accountNumber].mobile,
        email: users[accountNumber].email
    }));
    
    // Get all transactions
    let allTransactions = [];
    Object.keys(users).forEach(accountNumber => {
        const user = users[accountNumber];
        if (user.transactions) {
            user.transactions.forEach(txn => {
                allTransactions.push({
                    ...txn,
                    accountNumber: accountNumber
                });
            });
        }
    });
    
    // Sort transactions by date (newest first)
    allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Get PENDING loans and credit cards
    const allLoans = JSON.parse(localStorage.getItem('pendingLoans') || '[]');
    const allCards = JSON.parse(localStorage.getItem('pendingCreditCards') || '[]');
    
    // Filter only PENDING applications
    const pendingLoans = allLoans.filter(loan => loan.status === 'PENDING');
    const pendingCards = allCards.filter(card => card.status === 'PENDING');
    
    // Calculate statistics
    const totalBalance = userList.reduce((sum, user) => sum + user.balance, 0);
    
    adminDashboard.innerHTML = `
        <div class="admin-stats">
            <div class="stat-card">
                <h3><i class="fas fa-users"></i> Total Users</h3>
                <div class="stat-number">${userList.length}</div>
            </div>
            <div class="stat-card">
                <h3><i class="fas fa-money-bill-wave"></i> Total Bank Balance</h3>
                <div class="stat-number">₹${totalBalance.toFixed(2)}</div>
            </div>
            <div class="stat-card">
                <h3><i class="fas fa-hand-holding-usd"></i> Pending Loans</h3>
                <div class="stat-number">${pendingLoans.length}</div>
            </div>
            <div class="stat-card">
                <h3><i class="fas fa-credit-card"></i> Pending Cards</h3>
                <div class="stat-number">${pendingCards.length}</div>
            </div>
        </div>
        
        <div class="admin-sections">
            <div class="admin-section-card">
                <h3><i class="fas fa-hand-holding-usd"></i> Pending Loan Applications</h3>
                <div id="pendingLoansList">
                    ${pendingLoans.length > 0 ? 
                        pendingLoans.map(loan => `
                            <div class="pending-item">
                                <div>
                                    <strong>Account:</strong> ${loan.accountNumber}<br>
                                    <strong>Type:</strong> ${loan.type}<br>
                                    <strong>Amount:</strong> ₹${loan.amount.toFixed(2)}<br>
                                    <strong>Applied:</strong> ${loan.appliedDate}
                                </div>
                                <div class="pending-actions">
                                    <button onclick="approveLoan('${loan.id}')" class="approve-btn">Approve</button>
                                    <button onclick="rejectLoan('${loan.id}')" class="reject-btn">Reject</button>
                                </div>
                            </div>
                        `).join('') : 
                        '<p class="no-data">No pending loan applications</p>'
                    }
                </div>
            </div>
            
            <div class="admin-section-card">
                <h3><i class="fas fa-credit-card"></i> Pending Credit Card Applications</h3>
                <div id="pendingCreditCardsList">
                    ${pendingCards.length > 0 ? 
                        pendingCards.map(card => `
                            <div class="pending-item">
                                <div>
                                    <strong>Account:</strong> ${card.accountNumber}<br>
                                    <strong>Type:</strong> ${card.type}<br>
                                    <strong>Limit:</strong> ₹${card.creditLimit.toFixed(2)}<br>
                                    <strong>Applied:</strong> ${card.appliedDate}
                                </div>
                                <div class="pending-actions">
                                    <button onclick="approveCreditCard('${card.id}')" class="approve-btn">Approve</button>
                                    <button onclick="rejectCreditCard('${card.id}')" class="reject-btn">Reject</button>
                                </div>
                            </div>
                        `).join('') : 
                        '<p class="no-data">No pending credit card applications</p>'
                    }
                </div>
            </div>
            
            <div class="admin-section-card full-width">
                <h3><i class="fas fa-history"></i> Bank Management</h3>
                <div class="tabs">
                    <button class="tab-btn active" onclick="showAdminTab('users')">All Users</button>
                    <button class="tab-btn" onclick="showAdminTab('transactions')">All Transactions</button>
                    <button class="tab-btn" onclick="showAdminTab('reverse')">Reverse Transaction</button>
                </div>
                
                <div id="adminUsersTab" class="tab-content">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Account Number</th>
                                <th>Name</th>
                                <th>Balance</th>
                                <th>Mobile</th>
                                <th>Email</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${userList.map(user => `
                                <tr>
                                    <td>${user.accountNumber}</td>
                                    <td>${user.name}</td>
                                    <td>₹${user.balance.toFixed(2)}</td>
                                    <td>${user.mobile}</td>
                                    <td>${user.email}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <div id="adminTransactionsTab" class="tab-content" style="display: none;">
                    <div class="recent-transactions">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Account</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${allTransactions.slice(0, 20).map(transaction => `
                                    <tr>
                                        <td>${transaction.date}</td>
                                        <td>${transaction.accountNumber}</td>
                                        <td>${transaction.type}</td>
                                        <td>₹${transaction.amount.toFixed(2)}</td>
                                        <td>${transaction.description || ''}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div id="adminReverseTab" class="tab-content" style="display: none;">
                    <div class="reverse-form">
                        <h4>Reverse Transaction</h4>
                        <div class="form-group">
                            <label>Transaction ID</label>
                            <input type="text" id="reverseTransactionId" placeholder="Enter transaction ID">
                        </div>
                        <button onclick="handleReverseTransaction()" class="btn">
                            <i class="fas fa-undo"></i> Reverse Transaction
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Show admin tab
function showAdminTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`admin${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Tab`).style.display = 'block';
    
    // Add active class to clicked button - Added safety check here
    // Note: 'event' is a global object in browsers, but should be passed as argument in modern JS
    const targetElement = event.target;
    if (targetElement && targetElement.classList && targetElement.tagName === 'BUTTON') {
        targetElement.classList.add('active');
    } else {
        // Find and activate the correct button if the event target was not the button itself
        const button = document.querySelector(`.tab-btn[onclick*="showAdminTab('${tabName}')"]`);
        if (button) button.classList.add('active');
    }
}

// Show transaction modal
function showTransactionModal(type) {
    let modalContent = '';
    let modalTitle = '';
    
    switch (type) {
        case 'deposit':
            modalTitle = 'Deposit Money';
            modalContent = `
                <h3>${modalTitle}</h3>
                <div class="form-group">
                    <label>Amount (₹)</label>
                    <input type="number" id="depositAmount" min="1" required>
                </div>
                <button onclick="handleDeposit()" class="btn">Deposit</button>
            `;
            break;
            
        case 'withdraw':
            modalTitle = 'Withdraw Money';
            modalContent = `
                <h3>${modalTitle}</h3>
                <p class="info-text">Minimum balance requirement: ₹1000</p>
                <div class="form-group">
                    <label>Amount (₹)</label>
                    <input type="number" id="withdrawAmount" min="1" required>
                </div>
                <button onclick="handleWithdraw()" class="btn">Withdraw</button>
            `;
            break;
            
        case 'transfer':
            modalTitle = 'Transfer Money';
            modalContent = `
                <h3>${modalTitle}</h3>
                <div class="form-group">
                    <label>To Account Number</label>
                    <input type="text" id="transferToAccount" required>
                </div>
                <div class="form-group">
                    <label>Amount (₹)</label>
                    <input type="number" id="transferAmount" min="1" required>
                </div>
                <div class="form-group">
                    <label>Description (Optional)</label>
                    <input type="text" id="transferDescription">
                </div>
                <button onclick="handleTransfer()" class="btn">Transfer</button>
            `;
            break;
            
        case 'loan':
            modalTitle = 'Apply for Loan';
            modalContent = `
                <h3>${modalTitle}</h3>
                <div class="form-group">
                    <label>Loan Type</label>
                    <select id="loanType" required>
                        <option value="">Select loan type</option>
                        <option value="HOME">Home Loan (8.5%)</option>
                        <option value="CAR">Car Loan (9.5%)</option>
                        <option value="EDUCATION">Education Loan (7.5%)</option>
                        <option value="PERSONAL">Personal Loan (12%)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Amount (₹)</label>
                    <input type="number" id="loanAmount" min="1000" required>
                </div>
                <div class="form-group">
                    <label>Tenure (Months)</label>
                    <select id="loanTenure" required>
                        <option value="12">12 Months</option>
                        <option value="24">24 Months</option>
                        <option value="36">36 Months</option>
                        <option value="60">60 Months</option>
                        <option value="120">120 Months</option>
                    </select>
                </div>
                <button onclick="handleLoanApplication()" class="btn">Apply for Loan</button>
            `;
            break;
            
        case 'creditCard':
            modalTitle = 'Apply for Credit Card';
            modalContent = `
                <h3>${modalTitle}</h3>
                <div class="form-group">
                    <label>Card Type</label>
                    <select id="creditCardType" required>
                        <option value="">Select card type</option>
                        <option value="GOLD">Gold Card (₹50,000 limit)</option>
                        <option value="PLATINUM">Platinum Card (₹1,00,000 limit)</option>
                        <option value="DIAMOND">Diamond Card (₹5,00,000 limit)</option>
                    </select>
                </div>
                <button onclick="handleCreditCardApplication()" class="btn">Apply for Credit Card</button>
            `;
            break;
    }
    
    document.getElementById('modalContent').innerHTML = modalContent;
    modal.classList.add('active');
}

// Show loan status modal
function showLoanStatusModal() {
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    const loans = user ? user.loans || [] : [];
    
    let modalContent = `
        <h3>Loan Application Status</h3>
        ${loans.length > 0 ? 
            loans.map(loan => `
                <div class="pending-item">
                    <div>
                        <strong>${loan.type} Loan</strong><br>
                        Amount: ₹${loan.amount.toFixed(2)}<br>
                        Tenure: ${loan.tenure} months<br>
                        Status: <span class="status-${loan.status.toLowerCase()}">${loan.status}</span><br>
                        Applied: ${loan.appliedDate}<br>
                        ${loan.processedDate ? `Processed: ${loan.processedDate}` : ''}
                    </div>
                </div>
            `).join('') : 
            '<p class="no-data">No loan applications found</p>'
        }
        <button onclick="modal.classList.remove('active')" class="btn">Close</button>
    `;
    
    document.getElementById('modalContent').innerHTML = modalContent;
    modal.classList.add('active');
}

// Show credit card status modal
function showCreditCardStatusModal() {
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    const cards = user ? user.creditCards || [] : [];
    
    let modalContent = `
        <h3>Credit Card Application Status</h3>
        ${cards.length > 0 ? 
            cards.map(card => `
                <div class="pending-item">
                    <div>
                        <strong>${card.type} Card</strong><br>
                        Credit Limit: ₹${card.creditLimit.toFixed(2)}<br>
                        Status: <span class="status-${card.status.toLowerCase()}">${card.status}</span><br>
                        Applied: ${card.appliedDate}<br>
                        ${card.processedDate ? `Processed: ${card.processedDate}` : ''}
                    </div>
                </div>
            `).join('') : 
            '<p class="no-data">No credit card applications found</p>'
        }
        <button onclick="modal.classList.remove('active')" class="btn">Close</button>
    `;
    
    document.getElementById('modalContent').innerHTML = modalContent;
    modal.classList.add('active');
}

// Handle deposit
function handleDeposit() {
    const amount = parseFloat(document.getElementById('depositAmount').value);
    
    if (!amount || amount <= 0) {
        showError('Please enter a valid amount');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    if (!user) {
        showError('User not found');
        return;
    }
    
    // Update balance
    user.balance += amount;
    
    // Add transaction
    if (!user.transactions) user.transactions = []; // Ensure transactions array exists
    user.transactions.push({
        id: 'TXN' + Date.now(),
        type: 'DEPOSIT',
        amount: amount,
        date: new Date().toLocaleString(),
        description: 'Cash Deposit'
    });
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    // Update current user
    currentUser.balance = user.balance;
    
    showSuccess(`Deposited ₹${amount.toFixed(2)} successfully!`);
    modal.classList.remove('active');
    
    // Refresh dashboard
    loadDashboardData();
}

// Handle withdrawal
function handleWithdraw() {
    const amount = parseFloat(document.getElementById('withdrawAmount').value);
    
    if (!amount || amount <= 0) {
        showError('Please enter a valid amount');
        return;
    }
    
    // Check minimum balance
    if (currentUser.balance - amount < 1000) {
        showError('Withdrawal would leave less than minimum balance of ₹1000');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    if (!user) {
        showError('User not found');
        return;
    }
    
    // Update balance
    user.balance -= amount;
    
    // Add transaction
    if (!user.transactions) user.transactions = []; // Ensure transactions array exists
    user.transactions.push({
        id: 'TXN' + Date.now(),
        type: 'WITHDRAW',
        amount: amount,
        date: new Date().toLocaleString(),
        description: 'Cash Withdrawal'
    });
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    // Update current user
    currentUser.balance = user.balance;
    
    showSuccess(`Withdrawn ₹${amount.toFixed(2)} successfully!`);
    modal.classList.remove('active');
    
    // Refresh dashboard
    loadDashboardData();
}

// Handle transfer (FIXED: Uses TRANSFER_OUT and TRANSFER_IN)
function handleTransfer() {
    const toAccount = document.getElementById('transferToAccount').value.trim();
    const amount = parseFloat(document.getElementById('transferAmount').value);
    const description = document.getElementById('transferDescription').value.trim();
    
    if (!toAccount || !amount || amount <= 0) {
        showError('Please enter valid transfer details');
        return;
    }
    
    // Check if transferring to same account
    if (toAccount === currentUser.accountNumber) {
        showError('Cannot transfer to same account');
        return;
    }
    
    // Check minimum balance
    if (currentUser.balance - amount < 1000) {
        showError('Transfer would leave less than minimum balance of ₹1000');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const fromUser = users[currentUser.accountNumber];
    const toUser = users[toAccount];
    
    if (!fromUser) {
        showError('Sender account not found');
        return;
    }
    
    if (!toUser) {
        showError('Recipient account not found');
        return;
    }
    
    // Update balances: SENDER'S balance is CUT, RECEIVER'S balance is ADDED.
    fromUser.balance -= amount;
    toUser.balance += amount;
    
    // Add transactions
    const transactionId = 'TXN' + Date.now();
    if (!fromUser.transactions) fromUser.transactions = [];
    if (!toUser.transactions) toUser.transactions = [];
    
    // 1. Sender (fromUser) transaction: Mark as TRANSFER_OUT (Deduction)
    fromUser.transactions.push({
        id: transactionId,
        type: 'TRANSFER_OUT',
        amount: amount,
        date: new Date().toLocaleString(),
        description: `Transfer to ${toAccount}: ${description || ''}`
    });
    
    // 2. Receiver (toUser) transaction: Mark as TRANSFER_IN (Addition)
    toUser.transactions.push({
        id: transactionId,
        type: 'TRANSFER_IN',
        amount: amount,
        date: new Date().toLocaleString(),
        description: `Transfer from ${currentUser.accountNumber}: ${description || ''}`
    });
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    // Update current user
    currentUser.balance = fromUser.balance;
    
    showSuccess(`Transferred ₹${amount.toFixed(2)} to account ${toAccount} successfully!`);
    modal.classList.remove('active');
    
    // Refresh dashboard
    loadDashboardData();
}

// Handle loan application
function handleLoanApplication() {
    const loanType = document.getElementById('loanType').value;
    const amount = parseFloat(document.getElementById('loanAmount').value);
    const tenure = parseInt(document.getElementById('loanTenure').value);
    
    if (!loanType || !amount || amount < 1000 || !tenure) {
        showError('Please fill all loan application details correctly');
        return;
    }
    
    // Check minimum balance for loan
    if (currentUser.balance < 5000) {
        showError('Minimum balance of ₹5000 required for loan application');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    if (!user) {
        showError('User not found');
        return;
    }
    
    // Create loan application
    const loanId = 'LOAN' + Date.now();
    const loan = {
        id: loanId,
        accountNumber: currentUser.accountNumber,
        type: loanType,
        amount: amount,
        tenure: tenure,
        interestRate: getInterestRate(loanType),
        status: 'PENDING',
        appliedDate: new Date().toLocaleString(),
        processedDate: ''
    };
    
    // Add to user's loans
    if (!user.loans) user.loans = [];
    user.loans.push(loan);
    
    // Add to pending loans
    const pendingLoans = JSON.parse(localStorage.getItem('pendingLoans') || '[]');
    pendingLoans.push(loan);
    localStorage.setItem('pendingLoans', JSON.stringify(pendingLoans));
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    showSuccess(`Loan application submitted successfully!\nType: ${loanType}\nAmount: ₹${amount.toFixed(2)}\nTenure: ${tenure} months`);
    modal.classList.remove('active');
}

// Handle credit card application
function handleCreditCardApplication() {
    const cardType = document.getElementById('creditCardType').value;
    
    if (!cardType) {
        showError('Please select a card type');
        return;
    }
    
    // Check minimum balance for credit card
    if (currentUser.balance < 10000) {
        showError('Minimum balance of ₹10,000 required for credit card application');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    const user = users[currentUser.accountNumber];
    
    if (!user) {
        showError('User not found');
        return;
    }
    
    // Create credit card application
    const cardId = 'CC' + Date.now();
    const card = {
        id: cardId,
        accountNumber: currentUser.accountNumber,
        type: cardType,
        creditLimit: getCreditLimit(cardType),
        status: 'PENDING',
        appliedDate: new Date().toLocaleString(),
        processedDate: ''
    };
    
    // Add to user's credit cards
    if (!user.creditCards) user.creditCards = [];
    user.creditCards.push(card);
    
    // Add to pending cards
    const pendingCards = JSON.parse(localStorage.getItem('pendingCreditCards') || '[]');
    pendingCards.push(card);
    localStorage.setItem('pendingCreditCards', JSON.stringify(pendingCards));
    
    // Save to localStorage
    localStorage.setItem('bankUsers', JSON.stringify(users));
    
    showSuccess(`Credit card application submitted successfully!\nCard Type: ${cardType}`);
    modal.classList.remove('active');
}

// Get interest rate
function getInterestRate(loanType) {
    switch(loanType) {
        case 'HOME': return 8.5;
        case 'CAR': return 9.5;
        case 'EDUCATION': return 7.5;
        default: return 12.0;
    }
}

// Get credit limit
function getCreditLimit(cardType) {
    switch(cardType) {
        case 'GOLD': return 50000;
        case 'PLATINUM': return 100000;
        case 'DIAMOND': return 500000;
        default: return 50000;
    }
}

// Approve loan
function approveLoan(loanId) {
    const pendingLoans = JSON.parse(localStorage.getItem('pendingLoans') || '[]');
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    
    let found = false;
    
    for (let loan of pendingLoans) {
        if (loan.id === loanId && loan.status === 'PENDING') {
            // Update loan status
            loan.status = 'APPROVED';
            loan.processedDate = new Date().toLocaleString();
            
            // Update user's balance
            const user = users[loan.accountNumber];
            if (user) {
                user.balance += loan.amount;
                
                // Add loan transaction
                if (!user.transactions) user.transactions = [];
                user.transactions.push({
                    id: 'TXN' + Date.now(),
                    type: 'LOAN',
                    amount: loan.amount,
                    date: new Date().toLocaleString(),
                    description: `${loan.type} Loan Approved`
                });
                
                // Update loan in user's record
                if (user.loans) {
                    const userLoan = user.loans.find(l => l.id === loanId);
                    if (userLoan) {
                        userLoan.status = 'APPROVED';
                        userLoan.processedDate = loan.processedDate;
                    }
                }
            }
            
            found = true;
            break;
        }
    }
    
    if (found) {
        // Save updated data
        localStorage.setItem('pendingLoans', JSON.stringify(pendingLoans));
        localStorage.setItem('bankUsers', JSON.stringify(users));
        
        showSuccess('Loan approved successfully!');
        
        // Refresh admin dashboard to remove from pending list
        loadAdminDashboard();
    } else {
        showError('Failed to approve loan');
    }
}

// Reject loan
function rejectLoan(loanId) {
    const pendingLoans = JSON.parse(localStorage.getItem('pendingLoans') || '[]');
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    
    let found = false;
    
    for (let loan of pendingLoans) {
        if (loan.id === loanId && loan.status === 'PENDING') {
            // Update loan status
            loan.status = 'REJECTED';
            loan.processedDate = new Date().toLocaleString();
            
            // Update loan in user's record
            const user = users[loan.accountNumber];
            if (user && user.loans) {
                const userLoan = user.loans.find(l => l.id === loanId);
                if (userLoan) {
                    userLoan.status = 'REJECTED';
                    userLoan.processedDate = loan.processedDate;
                }
            }
            
            found = true;
            break;
        }
    }
    
    if (found) {
        // Save updated data
        localStorage.setItem('pendingLoans', JSON.stringify(pendingLoans));
        localStorage.setItem('bankUsers', JSON.stringify(users));
        
        showSuccess('Loan rejected successfully!');
        
        // Refresh admin dashboard to remove from pending list
        loadAdminDashboard();
    } else {
        showError('Failed to reject loan');
    }
}

// Approve credit card
function approveCreditCard(cardId) {
    const pendingCards = JSON.parse(localStorage.getItem('pendingCreditCards') || '[]');
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    
    let found = false;
    
    for (let card of pendingCards) {
        if (card.id === cardId && card.status === 'PENDING') {
            // Update card status
            card.status = 'APPROVED';
            card.processedDate = new Date().toLocaleString();
            
            // Update card in user's record
            const user = users[card.accountNumber];
            if (user && user.creditCards) {
                const userCard = user.creditCards.find(c => c.id === cardId);
                if (userCard) {
                    userCard.status = 'APPROVED';
                    userCard.processedDate = card.processedDate;
                }
            }
            
            found = true;
            break;
        }
    }
    
    if (found) {
        // Save updated data
        localStorage.setItem('pendingCreditCards', JSON.stringify(pendingCards));
        localStorage.setItem('bankUsers', JSON.stringify(users));
        
        showSuccess('Credit card approved successfully!');
        
        // Refresh admin dashboard to remove from pending list
        loadAdminDashboard();
    } else {
        showError('Failed to approve credit card');
    }
}

// Reject credit card
function rejectCreditCard(cardId) {
    const pendingCards = JSON.parse(localStorage.getItem('pendingCreditCards') || '[]');
    const users = JSON.parse(localStorage.getItem('bankUsers') || '{}');
    
    let found = false;
    
    for (let card of pendingCards) {
        if (card.id === cardId && card.status === 'PENDING') {
            // Update card status
            card.status = 'REJECTED';
            card.processedDate = new Date().toLocaleString();
            
            // Update card in user's record
            const user = users[card.accountNumber];
            if (user && user.creditCards) {
                const userCard = user.creditCards.find(c => c.id === cardId);
                if (userCard) {
                    userCard.status = 'REJECTED';
                    userCard.processedDate = card.processedDate;
                }
            }
            
            found = true;
            break;
        }
    }
    
    if (found) {
        // Save updated data
        localStorage.setItem('pendingCreditCards', JSON.stringify(pendingCards));
        localStorage.setItem('bankUsers', JSON.stringify(users));
        
        showSuccess('Credit card rejected successfully!');
        
        // Refresh admin dashboard to remove from pending list
        loadAdminDashboard();
    } else {
        showError('Failed to reject credit card');
    }
}

function handleReverseTransaction() {
    const transactionId = document.getElementById('reverseTransactionId').value.trim();
    
    if (!transactionId) {
        showError('Please enter a transaction ID');
        return;
    }
    
    showSuccess(`Transaction ${transactionId} reversal requested!`);
    document.getElementById('reverseTransactionId').value = '';
}

// Add CSS for status indicators
function addStatusStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .status-pending { color: #f39c12; font-weight: bold; }
        .status-approved { color: #27ae60; font-weight: bold; }
        .status-rejected { color: #e74c3c; font-weight: bold; }
    `;
    document.head.appendChild(style);
}

// Utility functions
function showSuccess(message) {
    Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: message,
        timer: 3000,
        showConfirmButton: false
    });
}

function showError(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: message,
        timer: 3000,
        showConfirmButton: false
    });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Add status styles
    addStatusStyles();
    
    // Initialize the system
    init();
});