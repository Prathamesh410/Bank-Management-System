#include <iostream>
#include <string>
#include <vector>
#include <ctime>
#include <algorithm>
#include <iomanip>
#include <sstream>
#include <queue>
#include <stack>
#include <map>
#include <set>
#include <cstring>

using namespace std;

// Data Structures
struct Transaction {
    string id;
    string type; // "DEPOSIT", "WITHDRAW", "TRANSFER", "LOAN", "CREDIT_CARD", "REVERSAL"
    double amount;
    string fromAccount;
    string toAccount;
    string date;
    string description;
    bool reversed;
    string reversedTransaction;
    
    Transaction(string t, double a, string from = "", string to = "", string desc = "") {
        type = t;
        amount = a;
        fromAccount = from;
        toAccount = to;
        reversed = false;
        description = desc;
        reversedTransaction = "";
        
        // Generate unique ID
        time_t now = time(0);
        id = "TXN" + to_string(now) + to_string(rand() % 10000);
        
        // Set current date
        date = ctime(&now);
        date = date.substr(0, date.length() - 1);
    }
};

struct LoanApplication {
    string id;
    string accountNumber;
    string type; // "HOME", "CAR", "EDUCATION", "PERSONAL"
    double amount;
    double interestRate;
    int tenure; // in months
    string status; // "PENDING", "APPROVED", "REJECTED"
    string appliedDate;
    string processedDate;
    
    LoanApplication(string acc, string t, double a, int ten) {
        accountNumber = acc;
        type = t;
        amount = a;
        tenure = ten;
        status = "PENDING";
        
        // Set interest rate based on loan type
        if (t == "HOME") interestRate = 8.5;
        else if (t == "CAR") interestRate = 9.5;
        else if (t == "EDUCATION") interestRate = 7.5;
        else interestRate = 12.0;
        
        // Generate unique ID
        time_t now = time(0);
        id = "LOAN" + to_string(now) + to_string(rand() % 10000);
        
        // Set applied date
        appliedDate = ctime(&now);
        appliedDate = appliedDate.substr(0, appliedDate.length() - 1);
        processedDate = "";
    }
};

struct CreditCardApplication {
    string id;
    string accountNumber;
    string type; // "GOLD", "PLATINUM", "DIAMOND"
    double creditLimit;
    string status; // "PENDING", "APPROVED", "REJECTED"
    string appliedDate;
    string processedDate;
    
    CreditCardApplication(string acc, string t) {
        accountNumber = acc;
        type = t;
        status = "PENDING";
        
        // Set credit limit based on card type
        if (t == "GOLD") creditLimit = 50000;
        else if (t == "PLATINUM") creditLimit = 100000;
        else creditLimit = 500000; // DIAMOND
        
        // Generate unique ID
        time_t now = time(0);
        id = "CC" + to_string(now) + to_string(rand() % 10000);
        
        // Set applied date
        appliedDate = ctime(&now);
        appliedDate = appliedDate.substr(0, appliedDate.length() - 1);
        processedDate = "";
    }
};

// Node for Linked List
struct UserNode {
    string accountNumber;
    string name;
    string password;
    string address;
    string mobile;
    string email;
    double balance;
    double loanBalance;
    double creditCardBalance;
    vector<Transaction*> transactions;
    vector<LoanApplication*> loans;
    vector<CreditCardApplication*> creditCards;
    UserNode* next;
    
    UserNode(string acc, string n, string p, string addr, string mob, string mail, double bal) {
        accountNumber = acc;
        name = n;
        password = p;
        address = addr;
        mobile = mob;
        email = mail;
        balance = bal;
        loanBalance = 0;
        creditCardBalance = 0;
        next = nullptr;
    }
    
    ~UserNode() {
        for (auto txn : transactions) delete txn;
        for (auto loan : loans) delete loan;
        for (auto card : creditCards) delete card;
    }
};

// Binary Tree Node for storing users by balance range
struct BalanceTreeNode {
    double minBalance;
    double maxBalance;
    vector<UserNode*> users;
    BalanceTreeNode* left;
    BalanceTreeNode* right;
    
    BalanceTreeNode(double min, double max) {
        minBalance = min;
        maxBalance = max;
        left = right = nullptr;
    }
};

// Graph for tracking money flow
struct TransactionGraph {
    map<string, vector<pair<string, double>>> adjList;
    
    void addTransaction(string from, string to, double amount) {
        adjList[from].push_back({to, amount});
    }
    
    vector<pair<string, double>> getTransactionsFrom(string account) {
        if (adjList.find(account) != adjList.end()) {
            return adjList[account];
        }
        return vector<pair<string, double>>();
    }
    
    void removeTransaction(string from, string to, double amount) {
        if (adjList.find(from) != adjList.end()) {
            auto& transactions = adjList[from];
            transactions.erase(
                remove_if(transactions.begin(), transactions.end(),
                    [&](const pair<string, double>& p) {
                        return p.first == to && p.second == amount;
                    }),
                transactions.end()
            );
        }
    }
};

// Bank Management System Class
class BankSystem {
private:
    UserNode* head;
    UserNode* tail;
    int userCount;
    
    // Admin password
    string adminPassword;
    
    // Data structures
    queue<LoanApplication*> loanQueue;
    queue<CreditCardApplication*> creditCardQueue;
    stack<Transaction*> recentTransactions;
    BalanceTreeNode* balanceTree;
    TransactionGraph transactionGraph;
    
    // Minimum requirements
    const double MIN_BALANCE = 1000;
    const double MIN_LOAN_BALANCE = 5000;
    const double MIN_CREDIT_SCORE_BALANCE = 10000;
    
    // Helper function to find user
    UserNode* findUser(string accountNumber) {
        UserNode* current = head;
        while (current != nullptr) {
            if (current->accountNumber == accountNumber) {
                return current;
            }
            current = current->next;
        }
        return nullptr;
    }
    
    // Helper to add transaction to user
    void addTransactionToUser(UserNode* user, Transaction* txn) {
        user->transactions.push_back(txn);
        recentTransactions.push(txn);
    }
    
    // Balance Tree operations
    void insertIntoBalanceTree(UserNode* user) {
        if (!balanceTree) {
            balanceTree = new BalanceTreeNode(0, 10000);
        }
        insertIntoBalanceTreeHelper(balanceTree, user);
    }
    
    void insertIntoBalanceTreeHelper(BalanceTreeNode* node, UserNode* user) {
        if (user->balance >= node->minBalance && user->balance <= node->maxBalance) {
            node->users.push_back(user);
        } else if (user->balance < node->minBalance) {
            if (!node->left) {
                node->left = new BalanceTreeNode(node->minBalance / 2, node->minBalance);
            }
            insertIntoBalanceTreeHelper(node->left, user);
        } else {
            if (!node->right) {
                node->right = new BalanceTreeNode(node->maxBalance, node->maxBalance * 2);
            }
            insertIntoBalanceTreeHelper(node->right, user);
        }
    }
    
    // Update loan queue status
    void updateLoanQueueStatus(string loanId, string status) {
        // Create temporary queue to update status
        queue<LoanApplication*> tempQueue;
        
        while (!loanQueue.empty()) {
            LoanApplication* loan = loanQueue.front();
            loanQueue.pop();
            
            if (loan->id == loanId) {
                loan->status = status;
            }
            tempQueue.push(loan);
        }
        
        // Restore the queue
        while (!tempQueue.empty()) {
            loanQueue.push(tempQueue.front());
            tempQueue.pop();
        }
    }
    
    // Update credit card queue status
    void updateCreditCardQueueStatus(string cardId, string status) {
        queue<CreditCardApplication*> tempQueue;
        
        while (!creditCardQueue.empty()) {
            CreditCardApplication* card = creditCardQueue.front();
            creditCardQueue.pop();
            
            if (card->id == cardId) {
                card->status = status;
            }
            tempQueue.push(card);
        }
        
        while (!tempQueue.empty()) {
            creditCardQueue.push(tempQueue.front());
            tempQueue.pop();
        }
    }
    
    // Helper to delete balance tree
    void deleteBalanceTree(BalanceTreeNode* node) {
        if (!node) return;
        deleteBalanceTree(node->left);
        deleteBalanceTree(node->right);
        delete node;
    }

public:
    BankSystem() {
        head = tail = nullptr;
        userCount = 0;
        adminPassword = "admin123";
        balanceTree = nullptr;
        
        // Seed random number generator
        srand(time(0));
    }
    
    ~BankSystem() {
        // Clean up memory
        UserNode* current = head;
        while (current != nullptr) {
            UserNode* next = current->next;
            delete current;
            current = next;
        }
        
        // Clean up queues
        while (!loanQueue.empty()) {
            delete loanQueue.front();
            loanQueue.pop();
        }
        
        while (!creditCardQueue.empty()) {
            delete creditCardQueue.front();
            creditCardQueue.pop();
        }
        
        // Clean up recent transactions stack
        while (!recentTransactions.empty()) {
            delete recentTransactions.top();
            recentTransactions.pop();
        }
        
        // Clean up balance tree
        deleteBalanceTree(balanceTree);
    }
    
    // User Registration
    bool registerUser(string accountNumber, string name, string password, 
                     string address, string mobile, string email, double initialDeposit) {
        
        // Check if account already exists
        if (findUser(accountNumber) != nullptr) {
            return false;
        }
        
        // Check minimum deposit
        if (initialDeposit < MIN_BALANCE) {
            return false;
        }
        
        // Validate inputs
        if (accountNumber.empty() || name.empty() || password.empty() ||
            address.empty() || mobile.empty() || email.empty()) {
            return false;
        }
        
        // Create new user
        UserNode* newUser = new UserNode(accountNumber, name, password, address, mobile, email, initialDeposit);
        
        // Add to linked list
        if (head == nullptr) {
            head = tail = newUser;
        } else {
            tail->next = newUser;
            tail = newUser;
        }
        
        // Add initial deposit transaction
        Transaction* initialTxn = new Transaction("DEPOSIT", initialDeposit, "BANK", accountNumber, "Initial Deposit");
        addTransactionToUser(newUser, initialTxn);
        
        // Add to balance tree
        insertIntoBalanceTree(newUser);
        
        userCount++;
        return true;
    }
    
    // User Login - FIXED: Strict password validation
    UserNode* login(string accountNumber, string password) {
        UserNode* user = findUser(accountNumber);
        if (user != nullptr && user->password == password) {
            return user;
        }
        return nullptr;
    }
    
    // Admin Login - FIXED: Strict validation
    bool adminLogin(string password) {
        if (password.empty()) return false;
        return password == adminPassword;
    }
    
    // Deposit Money
    bool deposit(string accountNumber, double amount) {
        UserNode* user = findUser(accountNumber);
        if (user == nullptr || amount <= 0) {
            return false;
        }
        
        user->balance += amount;
        Transaction* txn = new Transaction("DEPOSIT", amount, "BANK", accountNumber, "Cash Deposit");
        addTransactionToUser(user, txn);
        
        // Update balance tree
        insertIntoBalanceTree(user);
        
        return true;
    }
    
    // Withdraw Money - FIXED: Minimum balance check
    bool withdraw(string accountNumber, double amount) {
        UserNode* user = findUser(accountNumber);
        if (user == nullptr || amount <= 0) {
            return false;
        }
        
        // Check minimum balance after withdrawal
        if (user->balance - amount < MIN_BALANCE) {
            return false;
        }
        
        user->balance -= amount;
        Transaction* txn = new Transaction("WITHDRAW", amount, accountNumber, "BANK", "Cash Withdrawal");
        addTransactionToUser(user, txn);
        
        // Update balance tree
        insertIntoBalanceTree(user);
        
        return true;
    }
    
    // Transfer Money - FIXED: Strict validation
    bool transfer(string fromAccount, string toAccount, double amount, string description = "") {
        // Check if transferring to same account
        if (fromAccount == toAccount) {
            return false;
        }
        
        UserNode* fromUser = findUser(fromAccount);
        UserNode* toUser = findUser(toAccount);
        
        if (fromUser == nullptr || toUser == nullptr || amount <= 0) {
            return false;
        }
        
        // Check minimum balance after transfer
        if (fromUser->balance - amount < MIN_BALANCE) {
            return false;
        }
        
        // Perform transfer
        fromUser->balance -= amount;
        toUser->balance += amount;
        
        // Create transaction
        string txnId = "TXN" + to_string(time(0)) + to_string(rand() % 10000);
        Transaction* txn1 = new Transaction("TRANSFER", amount, fromAccount, toAccount, description);
        Transaction* txn2 = new Transaction("TRANSFER", amount, fromAccount, toAccount, description);
        txn1->id = txnId;
        txn2->id = txnId;
        
        addTransactionToUser(fromUser, txn1);
        addTransactionToUser(toUser, txn2);
        
        // Add to transaction graph
        transactionGraph.addTransaction(fromAccount, toAccount, amount);
        
        // Update balance trees
        insertIntoBalanceTree(fromUser);
        insertIntoBalanceTree(toUser);
        
        return true;
    }
    
    // Apply for Loan - FIXED: Eligibility check
    bool applyForLoan(string accountNumber, string loanType, double amount, int tenure) {
        UserNode* user = findUser(accountNumber);
        if (user == nullptr) {
            return false;
        }
        
        // Check if user has minimum balance for loan eligibility
        if (user->balance < MIN_LOAN_BALANCE) {
            return false;
        }
        
        // Validate loan parameters
        if (amount <= 0 || tenure <= 0) {
            return false;
        }
        
        LoanApplication* loan = new LoanApplication(accountNumber, loanType, amount, tenure);
        user->loans.push_back(loan);
        loanQueue.push(loan);
        
        return true;
    }
    
    // Apply for Credit Card - FIXED: Eligibility check
    bool applyForCreditCard(string accountNumber, string cardType) {
        UserNode* user = findUser(accountNumber);
        if (user == nullptr) {
            return false;
        }
        
        // Check if user has minimum balance for credit card eligibility
        if (user->balance < MIN_CREDIT_SCORE_BALANCE) {
            return false;
        }
        
        CreditCardApplication* card = new CreditCardApplication(accountNumber, cardType);
        user->creditCards.push_back(card);
        creditCardQueue.push(card);
        
        return true;
    }
    
    // Admin Functions
    
    // Get pending loan applications - FIXED: Returns only pending
    vector<LoanApplication*> getPendingLoans() {
        vector<LoanApplication*> pendingLoans;
        queue<LoanApplication*> tempQueue = loanQueue;
        
        while (!tempQueue.empty()) {
            LoanApplication* loan = tempQueue.front();
            tempQueue.pop();
            
            if (loan->status == "PENDING") {
                pendingLoans.push_back(loan);
            }
        }
        
        return pendingLoans;
    }
    
    // Get pending credit card applications - FIXED: Returns only pending
    vector<CreditCardApplication*> getPendingCreditCards() {
        vector<CreditCardApplication*> pendingCards;
        queue<CreditCardApplication*> tempQueue = creditCardQueue;
        
        while (!tempQueue.empty()) {
            CreditCardApplication* card = tempQueue.front();
            tempQueue.pop();
            
            if (card->status == "PENDING") {
                pendingCards.push_back(card);
            }
        }
        
        return pendingCards;
    }
    
    // Approve Loan - FIXED: Updates user balance and status
    bool approveLoan(string loanId) {
        UserNode* current = head;
        bool found = false;
        
        while (current != nullptr) {
            for (auto loan : current->loans) {
                if (loan->id == loanId && loan->status == "PENDING") {
                    loan->status = "APPROVED";
                    current->loanBalance += loan->amount;
                    current->balance += loan->amount;
                    
                    // Update queue
                    updateLoanQueueStatus(loanId, "APPROVED");
                    
                    // Add transaction
                    Transaction* txn = new Transaction("LOAN", loan->amount, "BANK", current->accountNumber, 
                                                      loan->type + " Loan Approved");
                    addTransactionToUser(current, txn);
                    
                    // Set processed date
                    time_t now = time(0);
                    loan->processedDate = ctime(&now);
                    loan->processedDate = loan->processedDate.substr(0, loan->processedDate.length() - 1);
                    
                    found = true;
                    break;
                }
            }
            if (found) break;
            current = current->next;
        }
        
        return found;
    }
    
    // Reject Loan - FIXED: Updates status properly
    bool rejectLoan(string loanId) {
        UserNode* current = head;
        bool found = false;
        
        while (current != nullptr) {
            for (auto loan : current->loans) {
                if (loan->id == loanId && loan->status == "PENDING") {
                    loan->status = "REJECTED";
                    
                    // Update queue
                    updateLoanQueueStatus(loanId, "REJECTED");
                    
                    // Set processed date
                    time_t now = time(0);
                    loan->processedDate = ctime(&now);
                    loan->processedDate = loan->processedDate.substr(0, loan->processedDate.length() - 1);
                    
                    found = true;
                    break;
                }
            }
            if (found) break;
            current = current->next;
        }
        
        return found;
    }
    
    // Approve Credit Card - FIXED: Updates status properly
    bool approveCreditCard(string cardId) {
        UserNode* current = head;
        bool found = false;
        
        while (current != nullptr) {
            for (auto card : current->creditCards) {
                if (card->id == cardId && card->status == "PENDING") {
                    card->status = "APPROVED";
                    
                    // Update queue
                    updateCreditCardQueueStatus(cardId, "APPROVED");
                    
                    // Set processed date
                    time_t now = time(0);
                    card->processedDate = ctime(&now);
                    card->processedDate = card->processedDate.substr(0, card->processedDate.length() - 1);
                    
                    found = true;
                    break;
                }
            }
            if (found) break;
            current = current->next;
        }
        
        return found;
    }
    
    // Reject Credit Card - FIXED: Updates status properly
    bool rejectCreditCard(string cardId) {
        UserNode* current = head;
        bool found = false;
        
        while (current != nullptr) {
            for (auto card : current->creditCards) {
                if (card->id == cardId && card->status == "PENDING") {
                    card->status = "REJECTED";
                    
                    // Update queue
                    updateCreditCardQueueStatus(cardId, "REJECTED");
                    
                    // Set processed date
                    time_t now = time(0);
                    card->processedDate = ctime(&now);
                    card->processedDate = card->processedDate.substr(0, card->processedDate.length() - 1);
                    
                    found = true;
                    break;
                }
            }
            if (found) break;
            current = current->next;
        }
        
        return found;
    }
    
    // Reverse Transaction (Admin only) - FIXED: Proper reversal logic
    bool reverseTransaction(string transactionId) {
        UserNode* current = head;
        
        // First, find all users with this transaction
        vector<pair<UserNode*, Transaction*>> transactionsToReverse;
        
        while (current != nullptr) {
            for (auto txn : current->transactions) {
                if (txn->id == transactionId && !txn->reversed) {
                    transactionsToReverse.push_back({current, txn});
                }
            }
            current = current->next;
        }
        
        if (transactionsToReverse.empty()) {
            return false;
        }
        
        // Reverse each transaction
        for (auto& pair : transactionsToReverse) {
            UserNode* user = pair.first;
            Transaction* txn = pair.second;
            
            if (txn->type == "DEPOSIT") {
                // Reverse deposit means withdraw
                if (user->balance - txn->amount >= MIN_BALANCE) {
                    user->balance -= txn->amount;
                    txn->reversed = true;
                    
                    // Create reversal transaction
                    Transaction* reversal = new Transaction("REVERSAL", txn->amount, 
                                                           user->accountNumber, "BANK", 
                                                           "Reversal of transaction " + transactionId);
                    reversal->reversedTransaction = transactionId;
                    addTransactionToUser(user, reversal);
                } else {
                    return false; // Cannot reverse due to minimum balance
                }
            } else if (txn->type == "WITHDRAW") {
                // Reverse withdraw means deposit
                user->balance += txn->amount;
                txn->reversed = true;
                
                // Create reversal transaction
                Transaction* reversal = new Transaction("REVERSAL", txn->amount, 
                                                       "BANK", user->accountNumber, 
                                                       "Reversal of transaction " + transactionId);
                reversal->reversedTransaction = transactionId;
                addTransactionToUser(user, reversal);
            } else if (txn->type == "TRANSFER") {
                // Find the other user involved
                UserNode* otherUser = nullptr;
                if (!txn->fromAccount.empty() && txn->fromAccount != user->accountNumber) {
                    otherUser = findUser(txn->fromAccount);
                } else if (!txn->toAccount.empty() && txn->toAccount != user->accountNumber) {
                    otherUser = findUser(txn->toAccount);
                }
                
                if (otherUser) {
                    // Reverse the transaction
                    if (user->accountNumber == txn->fromAccount) {
                        // User was sender
                        if (otherUser->balance - txn->amount >= MIN_BALANCE) {
                            user->balance += txn->amount;
                            otherUser->balance -= txn->amount;
                            txn->reversed = true;
                            
                            // Create reversal transactions
                            Transaction* reversal1 = new Transaction("REVERSAL", txn->amount, 
                                                                    otherUser->accountNumber, 
                                                                    user->accountNumber, 
                                                                    "Reversal of transaction " + transactionId);
                            reversal1->reversedTransaction = transactionId;
                            addTransactionToUser(user, reversal1);
                            
                            Transaction* reversal2 = new Transaction("REVERSAL", txn->amount, 
                                                                    otherUser->accountNumber, 
                                                                    user->accountNumber, 
                                                                    "Reversal of transaction " + transactionId);
                            reversal2->reversedTransaction = transactionId;
                            addTransactionToUser(otherUser, reversal2);
                            
                            // Update transaction graph
                            transactionGraph.removeTransaction(user->accountNumber, otherUser->accountNumber, txn->amount);
                        } else {
                            return false; // Cannot reverse due to receiver's minimum balance
                        }
                    } else {
                        // User was receiver
                        if (otherUser->balance - txn->amount >= MIN_BALANCE) {
                            user->balance -= txn->amount;
                            otherUser->balance += txn->amount;
                            txn->reversed = true;
                            
                            // Create reversal transactions
                            Transaction* reversal1 = new Transaction("REVERSAL", txn->amount, 
                                                                    user->accountNumber, 
                                                                    otherUser->accountNumber, 
                                                                    "Reversal of transaction " + transactionId);
                            reversal1->reversedTransaction = transactionId;
                            addTransactionToUser(user, reversal1);
                            
                            Transaction* reversal2 = new Transaction("REVERSAL", txn->amount, 
                                                                    user->accountNumber, 
                                                                    otherUser->accountNumber, 
                                                                    "Reversal of transaction " + transactionId);
                            reversal2->reversedTransaction = transactionId;
                            addTransactionToUser(otherUser, reversal2);
                            
                            // Update transaction graph
                            transactionGraph.removeTransaction(otherUser->accountNumber, user->accountNumber, txn->amount);
                        } else {
                            return false; // Cannot reverse due to sender's minimum balance
                        }
                    }
                }
            }
        }
        
        return true;
    }
    
    // Get all users (Admin only)
    vector<UserNode*> getAllUsers() {
        vector<UserNode*> users;
        UserNode* current = head;
        while (current != nullptr) {
            users.push_back(current);
            current = current->next;
        }
        return users;
    }
    
    // Get all transactions (Admin only) - FIXED: Proper serialization
    vector<Transaction*> getAllTransactions() {
        vector<Transaction*> allTransactions;
        stack<Transaction*> tempStack = recentTransactions;
        set<string> addedTransactions;
        
        // Add from recent transactions stack
        while (!tempStack.empty()) {
            Transaction* txn = tempStack.top();
            tempStack.pop();
            
            if (addedTransactions.find(txn->id) == addedTransactions.end()) {
                allTransactions.push_back(txn);
                addedTransactions.insert(txn->id);
            }
        }
        
        // Add from all users
        UserNode* current = head;
        while (current != nullptr) {
            for (auto txn : current->transactions) {
                if (addedTransactions.find(txn->id) == addedTransactions.end()) {
                    allTransactions.push_back(txn);
                    addedTransactions.insert(txn->id);
                }
            }
            current = current->next;
        }
        
        return allTransactions;
    }
    
    // Get user's transaction history
    vector<Transaction*> getUserTransactions(string accountNumber) {
        UserNode* user = findUser(accountNumber);
        if (user != nullptr) {
            return user->transactions;
        }
        return vector<Transaction*>();
    }
    
    // Get user's loan applications
    vector<LoanApplication*> getUserLoans(string accountNumber) {
        UserNode* user = findUser(accountNumber);
        if (user != nullptr) {
            return user->loans;
        }
        return vector<LoanApplication*>();
    }
    
    // Get user's credit card applications
    vector<CreditCardApplication*> getUserCreditCards(string accountNumber) {
        UserNode* user = findUser(accountNumber);
        if (user != nullptr) {
            return user->creditCards;
        }
        return vector<CreditCardApplication*>();
    }
    
    // Get total bank balance
    double getTotalBankBalance() {
        double total = 0;
        UserNode* current = head;
        while (current != nullptr) {
            total += current->balance;
            current = current->next;
        }
        return total;
    }
    
    // Get number of users
    int getUserCount() {
        return userCount;
    }
    
    // Get bank statistics
    string getBankStatistics() {
        double totalBalance = getTotalBankBalance();
        int totalLoans = 0;
        int totalCreditCards = 0;
        
        UserNode* current = head;
        while (current != nullptr) {
            totalLoans += current->loans.size();
            totalCreditCards += current->creditCards.size();
            current = current->next;
        }
        
        int pendingLoans = 0;
        queue<LoanApplication*> tempLoanQueue = loanQueue;
        while (!tempLoanQueue.empty()) {
            if (tempLoanQueue.front()->status == "PENDING") {
                pendingLoans++;
            }
            tempLoanQueue.pop();
        }
        
        int pendingCards = 0;
        queue<CreditCardApplication*> tempCardQueue = creditCardQueue;
        while (!tempCardQueue.empty()) {
            if (tempCardQueue.front()->status == "PENDING") {
                pendingCards++;
            }
            tempCardQueue.pop();
        }
        
        stringstream ss;
        ss << "Total Users: " << userCount << "\n"
           << "Total Bank Balance: " << fixed << setprecision(2) << totalBalance << "\n"
           << "Total Loans: " << totalLoans << "\n"
           << "Pending Loans: " << pendingLoans << "\n"
           << "Total Credit Cards: " << totalCreditCards << "\n"
           << "Pending Credit Cards: " << pendingCards;
        
        return ss.str();
    }
    
    // Get users by balance range
    vector<UserNode*> getUsersByBalanceRange(double min, double max) {
        vector<UserNode*> result;
        getUsersByBalanceRangeHelper(balanceTree, min, max, result);
        return result;
    }
    
    // Change admin password
    bool changeAdminPassword(string oldPassword, string newPassword) {
        if (adminPassword == oldPassword && !newPassword.empty()) {
            adminPassword = newPassword;
            return true;
        }
        return false;
    }
    
private:
    void getUsersByBalanceRangeHelper(BalanceTreeNode* node, double min, double max, vector<UserNode*>& result) {
        if (!node) return;
        
        // Check if node range overlaps with query range
        if (node->maxBalance >= min && node->minBalance <= max) {
            for (auto user : node->users) {
                if (user->balance >= min && user->balance <= max) {
                    result.push_back(user);
                }
            }
        }
        
        // Search in children
        if (node->left && min <= node->minBalance) {
            getUsersByBalanceRangeHelper(node->left, min, max, result);
        }
        if (node->right && max >= node->maxBalance) {
            getUsersByBalanceRangeHelper(node->right, min, max, result);
        }
    }
};

// Global bank system instance
BankSystem bank;

// Helper function to convert string to char*
char* stringToChar(const string& str) {
    char* result = new char[str.length() + 1];
    strcpy(result, str.c_str());
    return result;
}

// Exported C functions for JavaScript interaction
extern "C" {
    // User Registration
    bool registerUserJS(const char* accountNumber, const char* name, const char* password,
                       const char* address, const char* mobile, const char* email, double initialDeposit) {
        return bank.registerUser(accountNumber, name, password, address, mobile, email, initialDeposit);
    }
    
   // In the extern "C" section, update the loginJS function:
const char* loginJS(const char* accountNumber, const char* password) {
    // Check for null inputs
    if (!accountNumber || !password || strlen(accountNumber) == 0 || strlen(password) == 0) {
        return stringToChar("{\"error\":\"Invalid input\"}");
    }
    
    UserNode* user = bank.login(accountNumber, password);
    if (user != nullptr) {
        // Return user info as JSON string
        stringstream json;
        json << "{"
             << "\"accountNumber\":\"" << user->accountNumber << "\","
             << "\"name\":\"" << user->name << "\","
             << "\"balance\":" << fixed << setprecision(2) << user->balance << ","
             << "\"address\":\"" << user->address << "\","
             << "\"mobile\":\"" << user->mobile << "\","
             << "\"email\":\"" << user->email << "\""
             << "}";
        
        return stringToChar(json.str());
    }
    
    // Return empty JSON on failed login (not null)
    return stringToChar("{}");
}


    
    // Admin Login - FIXED
    bool adminLoginJS(const char* password) {
        return bank.adminLogin(password);
    }
    
    // Deposit
    bool depositJS(const char* accountNumber, double amount) {
        return bank.deposit(accountNumber, amount);
    }
    
    // Withdraw - FIXED
    bool withdrawJS(const char* accountNumber, double amount) {
        return bank.withdraw(accountNumber, amount);
    }
    
    // Transfer - FIXED
    bool transferJS(const char* fromAccount, const char* toAccount, double amount, const char* description) {
        return bank.transfer(fromAccount, toAccount, amount, description ? description : "");
    }
    
    // Apply for Loan - FIXED
    bool applyForLoanJS(const char* accountNumber, const char* loanType, double amount, int tenure) {
        return bank.applyForLoan(accountNumber, loanType, amount, tenure);
    }
    
    // Apply for Credit Card - FIXED
    bool applyForCreditCardJS(const char* accountNumber, const char* cardType) {
        return bank.applyForCreditCard(accountNumber, cardType);
    }
    
    // Get user transactions
    const char* getUserTransactionsJS(const char* accountNumber) {
        vector<Transaction*> transactions = bank.getUserTransactions(accountNumber);
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < transactions.size(); i++) {
            Transaction* txn = transactions[i];
            json << "{"
                 << "\"id\":\"" << txn->id << "\","
                 << "\"type\":\"" << txn->type << "\","
                 << "\"amount\":" << fixed << setprecision(2) << txn->amount << ","
                 << "\"from\":\"" << txn->fromAccount << "\","
                 << "\"to\":\"" << txn->toAccount << "\","
                 << "\"date\":\"" << txn->date << "\","
                 << "\"description\":\"" << txn->description << "\","
                 << "\"reversed\":" << (txn->reversed ? "true" : "false") << ","
                 << "\"reversedTransaction\":\"" << txn->reversedTransaction << "\""
                 << "}";
            
            if (i < transactions.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Get user loans - FIXED
    const char* getUserLoansJS(const char* accountNumber) {
        vector<LoanApplication*> loans = bank.getUserLoans(accountNumber);
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < loans.size(); i++) {
            LoanApplication* loan = loans[i];
            json << "{"
                 << "\"id\":\"" << loan->id << "\","
                 << "\"type\":\"" << loan->type << "\","
                 << "\"amount\":" << fixed << setprecision(2) << loan->amount << ","
                 << "\"interestRate\":" << loan->interestRate << ","
                 << "\"tenure\":" << loan->tenure << ","
                 << "\"status\":\"" << loan->status << "\","
                 << "\"appliedDate\":\"" << loan->appliedDate << "\","
                 << "\"processedDate\":\"" << loan->processedDate << "\""
                 << "}";
            
            if (i < loans.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Get user credit cards - FIXED
    const char* getUserCreditCardsJS(const char* accountNumber) {
        vector<CreditCardApplication*> cards = bank.getUserCreditCards(accountNumber);
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < cards.size(); i++) {
            CreditCardApplication* card = cards[i];
            json << "{"
                 << "\"id\":\"" << card->id << "\","
                 << "\"type\":\"" << card->type << "\","
                 << "\"creditLimit\":" << fixed << setprecision(2) << card->creditLimit << ","
                 << "\"status\":\"" << card->status << "\","
                 << "\"appliedDate\":\"" << card->appliedDate << "\","
                 << "\"processedDate\":\"" << card->processedDate << "\""
                 << "}";
            
            if (i < cards.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Admin functions
    
    // Get pending loans - FIXED
    const char* getPendingLoansJS() {
        vector<LoanApplication*> loans = bank.getPendingLoans();
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < loans.size(); i++) {
            LoanApplication* loan = loans[i];
            json << "{"
                 << "\"id\":\"" << loan->id << "\","
                 << "\"accountNumber\":\"" << loan->accountNumber << "\","
                 << "\"type\":\"" << loan->type << "\","
                 << "\"amount\":" << fixed << setprecision(2) << loan->amount << ","
                 << "\"interestRate\":" << loan->interestRate << ","
                 << "\"tenure\":" << loan->tenure << ","
                 << "\"status\":\"" << loan->status << "\","
                 << "\"appliedDate\":\"" << loan->appliedDate << "\""
                 << "}";
            
            if (i < loans.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Get pending credit cards - FIXED
    const char* getPendingCreditCardsJS() {
        vector<CreditCardApplication*> cards = bank.getPendingCreditCards();
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < cards.size(); i++) {
            CreditCardApplication* card = cards[i];
            json << "{"
                 << "\"id\":\"" << card->id << "\","
                 << "\"accountNumber\":\"" << card->accountNumber << "\","
                 << "\"type\":\"" << card->type << "\","
                 << "\"creditLimit\":" << fixed << setprecision(2) << card->creditLimit << ","
                 << "\"status\":\"" << card->status << "\","
                 << "\"appliedDate\":\"" << card->appliedDate << "\""
                 << "}";
            
            if (i < cards.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Approve Loan - FIXED
    bool approveLoanJS(const char* loanId) {
        return bank.approveLoan(loanId);
    }
    
    // Reject Loan - FIXED
    bool rejectLoanJS(const char* loanId) {
        return bank.rejectLoan(loanId);
    }
    
    // Approve Credit Card - FIXED
    bool approveCreditCardJS(const char* cardId) {
        return bank.approveCreditCard(cardId);
    }
    
    // Reject Credit Card - FIXED
    bool rejectCreditCardJS(const char* cardId) {
        return bank.rejectCreditCard(cardId);
    }
    
    // Reverse Transaction - FIXED
    bool reverseTransactionJS(const char* transactionId) {
        return bank.reverseTransaction(transactionId);
    }
    
    // Get all users
    const char* getAllUsersJS() {
        vector<UserNode*> users = bank.getAllUsers();
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < users.size(); i++) {
            UserNode* user = users[i];
            json << "{"
                 << "\"accountNumber\":\"" << user->accountNumber << "\","
                 << "\"name\":\"" << user->name << "\","
                 << "\"balance\":" << fixed << setprecision(2) << user->balance << ","
                 << "\"address\":\"" << user->address << "\","
                 << "\"mobile\":\"" << user->mobile << "\","
                 << "\"email\":\"" << user->email << "\","
                 << "\"loanBalance\":" << user->loanBalance << ","
                 << "\"creditCardBalance\":" << user->creditCardBalance
                 << "}";
            
            if (i < users.size() - 1) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Get all transactions
    const char* getAllTransactionsJS() {
        vector<Transaction*> transactions = bank.getAllTransactions();
        
        // Sort by date (newest first)
        sort(transactions.begin(), transactions.end(), 
            [](Transaction* a, Transaction* b) {
                return a->date > b->date;
            });
        
        stringstream json;
        json << "[";
        for (size_t i = 0; i < transactions.size() && i < 50; i++) { // Limit to 50 transactions
            Transaction* txn = transactions[i];
            json << "{"
                 << "\"id\":\"" << txn->id << "\","
                 << "\"type\":\"" << txn->type << "\","
                 << "\"amount\":" << fixed << setprecision(2) << txn->amount << ","
                 << "\"from\":\"" << txn->fromAccount << "\","
                 << "\"to\":\"" << txn->toAccount << "\","
                 << "\"date\":\"" << txn->date << "\","
                 << "\"description\":\"" << txn->description << "\","
                 << "\"reversed\":" << (txn->reversed ? "true" : "false") << ","
                 << "\"reversedTransaction\":\"" << txn->reversedTransaction << "\""
                 << "}";
            
            if (i < transactions.size() - 1 && i < 49) {
                json << ",";
            }
        }
        json << "]";
        
        return stringToChar(json.str());
    }
    
    // Get bank statistics
    const char* getBankStatsJS() {
        string stats = bank.getBankStatistics();
        
        // Parse the statistics string to create JSON
        stringstream json;
        json << "{";
        
        // Extract values from stats string
        vector<string> lines;
        stringstream ss(stats);
        string line;
        
        while (getline(ss, line)) {
            size_t colonPos = line.find(": ");
            if (colonPos != string::npos) {
                string key = line.substr(0, colonPos);
                string value = line.substr(colonPos + 2);
                
                // Clean up key for JSON
                for (char& c : key) {
                    if (c == ' ') c = '_';
                }
                
                transform(key.begin(), key.end(), key.begin(), ::tolower);
                
                // Check if value is numeric
                bool isNumeric = !value.empty() && 
                                all_of(value.begin(), value.end(), 
                                    [](char c) { return isdigit(c) || c == '.' || c == '-'; });
                
                if (isNumeric) {
                    json << "\"" << key << "\":" << value;
                } else {
                    json << "\"" << key << "\":\"" << value << "\"";
                }
                
                json << ",";
            }
        }
        
        // Remove trailing comma and close JSON
        string jsonStr = json.str();
        if (!jsonStr.empty() && jsonStr.back() == ',') {
            jsonStr.pop_back();
        }
        
        return stringToChar(jsonStr + "}");
    }
    
    // Change admin password
    bool changeAdminPasswordJS(const char* oldPassword, const char* newPassword) {
        return bank.changeAdminPassword(oldPassword, newPassword);
    }
    
    // Clean up memory for strings returned to JavaScript
    void freeString(char* str) {
        delete[] str;
    }
}