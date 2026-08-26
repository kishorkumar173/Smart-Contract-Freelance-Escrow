# Smart Contract-Based Freelance Payment Escrow System

A blockchain-based freelance payment escrow system built using Solidity and Hardhat. The project enables clients to securely lock freelance payments inside a smart contract and release funds to freelancers after successful work completion and client approval.

The system demonstrates trust-minimized payment settlement using Ethereum-compatible smart contracts, role-based access control, escrow state management, automated payment release, refunds, dispute handling, and event-based transaction tracking.

---

## 📌 Overview

Traditional freelance platforms rely on centralized intermediaries to hold payments, verify work, resolve disputes, and process settlements. This creates dependencies on third-party platforms and can introduce additional fees, delays, and trust requirements.

This project implements an Ethereum-compatible smart contract that acts as a decentralized escrow layer between a client and a freelancer.

The client deposits funds into the smart contract before work begins. The funds remain locked until the agreed workflow is completed. Once the freelancer submits the completed work and the client approves it, the smart contract automatically releases the escrowed payment.

The system also supports cancellation, refunds, and dispute resolution through predefined smart contract rules.

---

## 🎯 Objectives

- Implement a decentralized freelance payment escrow.
- Lock client funds securely inside a smart contract.
- Define separate client and freelancer roles.
- Implement controlled project state transitions.
- Enable milestone/work submission and approval.
- Automatically release payments after approval.
- Support cancellation and refund mechanisms.
- Provide dispute management through an arbitrator.
- Emit blockchain events for transparency and auditing.
- Test smart contract functionality using Hardhat.
- Simulate blockchain transactions without requiring real cryptocurrency.

---

## ❗ Problem Statement

Freelance transactions involve trust between two parties who may not know each other.

A typical workflow is:

```text
Client
   |
   | Payment
   v
Freelance Platform
   |
   | Work Approval
   v
Freelancer

Centralized platforms act as intermediaries for payment management and dispute resolution.

Potential problems include:

Platform dependency
Transaction fees
Payment delays
Disputes
Chargebacks
Lack of transparent transaction history
Cross-border payment difficulties
💡 Proposed Solution

This project replaces the traditional payment intermediary with a blockchain smart contract.

Client
   |
   | Deposit Funds
   v
+-----------------------+
|   Smart Contract      |
|       ESCROW          |
+-----------------------+
          |
          | Work Completed
          v
      Freelancer
          |
          | Submit Work
          v
       Client
          |
          | Approve
          v
+-----------------------+
| Payment Released      |
+-----------------------+

The smart contract automatically enforces the predefined rules.

🔗 Escrow Workflow
Client Creates Escrow
        ↓
Client Funds Escrow
        ↓
Smart Contract Locks Funds
        ↓
Freelancer Starts Work
        ↓
Freelancer Submits Work
        ↓
Client Reviews Work
        ↓
Client Approves
        ↓
Smart Contract Releases Payment
        ↓
Freelancer Receives Funds
Alternative Workflow
Escrow
   ↓
Cancellation / Dispute
   ↓
Refund or Arbitrator Resolution
   ↓
Settlement
👥 System Actors
Client

The client creates and funds an escrow.

Responsibilities:

Create escrow
Deposit funds
Review submitted work
Approve payment
Cancel eligible projects
Raise disputes
Freelancer

The freelancer performs the assigned work.

Responsibilities:

Start work
Submit completed work
Receive approved payment
Raise disputes when required
Arbitrator

An optional trusted dispute resolver.

Responsibilities:

Review disputed escrow
Resolve disputes
Authorize appropriate settlement
🏗️ System Architecture
                    Blockchain Network
                           |
                    FreelanceEscrow
                    Smart Contract
                           |
          +----------------+----------------+
          |                |                |
        Client         Freelancer       Arbitrator
          |                |                |
          +----------------+----------------+
                           |
                     Escrow Storage
                           |
                 +---------+---------+
                 |                   |
             Funds Locked       Project State
                 |                   |
                 +---------+---------+
                           |
                         Events
🔄 Smart Contract State Machine

The escrow follows controlled state transitions.

CREATED
   |
   | Fund
   v
FUNDED
   |
   | Start Work
   v
IN_PROGRESS
   |
   | Submit Work
   v
SUBMITTED
   |
   | Client Approval
   v
COMPLETED

Alternative:

FUNDED / IN_PROGRESS
        |
        | Cancellation
        v
    CANCELLED
        |
        v
     REFUNDED

Dispute flow:

Any Eligible Party
       |
       v
   DISPUTED
       |
       v
   Arbitrator
      / \
     /   \
Refund   Release
📊 Contract States
State	Description
CREATED	Escrow has been created but not funded
FUNDED	Client has deposited the required funds
IN_PROGRESS	Freelancer has started the work
SUBMITTED	Freelancer has submitted the completed work
COMPLETED	Client approved the work and payment was released
CANCELLED	Project was cancelled
DISPUTED	Escrow is under dispute
REFUNDED	Funds were returned to the client
🛠️ Technology Stack
Blockchain
Ethereum-compatible blockchain
Solidity
Smart Contracts
Development
Node.js
Hardhat
Ethers.js
JavaScript
Testing
Hardhat
Mocha
Chai
Simulation
Remix IDE
Hardhat Local Network
Remix VM / local blockchain
Optional Frontend
React
Ethers.js
MetaMask
🧠 Blockchain Concepts Demonstrated

This project demonstrates practical usage of:

Blockchain
Ethereum
Smart Contracts
Solidity
Wallet Addresses
msg.sender
msg.value
payable
mapping
struct
enum
modifier
require()
revert()
Events
Transactions
Gas
Transaction Hash
Contract State
Escrow
Role-Based Access Control
Local Blockchain
Testnet Simulation
Decentralized Applications
📁 Project Structure
Freelance-Payment-Escrow-Blockchain/
│
├── contracts/
│   └── FreelanceEscrow.sol
│
├── scripts/
│   ├── deploy.js
│   └── interact.js
│
├── test/
│   └── FreelanceEscrow.test.js
│
├── frontend/
│   ├── src/
│   └── components/
│
├── screenshots/
│   ├── 01-project-structure.png
│   ├── 02-smart-contract.png
│   ├── 03-contract-compilation.png
│   ├── 04-hardhat-tests.png
│   ├── 05-local-blockchain.png
│   ├── 06-contract-deployment.png
│   ├── 07-remix-deployment.png
│   ├── 08-escrow-funding.png
│   ├── 09-escrow-details.png
│   └── 10-access-control-test.png
│
├── docs/
├── reports/
├── artifacts/
│
├── README.md
├── package.json
├── hardhat.config.js
└── .gitignore
🔐 Smart Contract Features

The FreelanceEscrow.sol contract provides the core escrow functionality.

Escrow Creation
createEscrow()

Creates a new freelance project and assigns a client and freelancer.

Funding
fundEscrow()

Allows the client to deposit the agreed amount into the escrow.

The funds remain inside the smart contract until settlement.

Start Work
startWork()

Allows only the assigned freelancer to begin the project.

Submit Work
submitWork()

Allows the freelancer to mark the work as submitted.

Approve and Release Payment
approveAndReleasePayment()

Allows the client to approve the submitted work.

The escrowed funds are then released to the freelancer.

Cancellation and Refund
cancelAndRefund()

Allows eligible cancellation scenarios and returns the escrowed funds to the client.

Dispute
raiseDispute()

Places the escrow into a disputed state.

Dispute Resolution
resolveDispute()

Allows the designated arbitrator to resolve the dispute according to the implemented rules.

📢 Smart Contract Events

The contract emits events to provide an immutable transaction history.

Examples:

EscrowCreated
FundsDeposited
WorkSubmitted
PaymentReleased
RefundIssued
DisputeRaised

Events can be consumed by frontends, blockchain explorers, monitoring systems, and analytics applications.

🔒 Security Features

The project implements several smart contract security principles.

Access Control

Functions verify whether the caller is the client, freelancer, or arbitrator.

Example:

require(
    msg.sender == escrow.freelancer,
    "Only freelancer can perform this action"
);
State Validation

Functions verify that the escrow is in the correct state before performing an operation.

For example:

FUNDED → startWork()
IN_PROGRESS → submitWork()
SUBMITTED → approveAndReleasePayment()

Invalid transitions are rejected.

Double Payment Protection

After settlement, escrow funds are cleared and the state changes to COMPLETED.

This prevents the same escrow from being paid multiple times.

Checks-Effects-Interactions

The contract follows the checks-effects-interactions pattern when processing payments.

Address Validation

Invalid or zero addresses are rejected during escrow creation.

Reentrancy Protection

Payment operations are designed to prevent repeated withdrawals and can use a reentrancy guard where required.

🧪 Testing

The project includes automated Hardhat tests.

Test scenarios include:

Client creates escrow
Invalid freelancer address rejected
Correct funding amount accepted
Insufficient funding rejected
Freelancer starts work
Unauthorized user cannot start work
Freelancer submits work
Client approves work
Payment reaches freelancer
Payment cannot be released twice
Client cancellation
Refund processing
Unauthorized refund attempt
Dispute creation
Contract balance validation

Run the tests with:

npx hardhat test

Expected result:

15 passing
🖥️ Local Blockchain

The project can be executed without real cryptocurrency.

Start the local blockchain:

npx hardhat node

This creates local accounts containing simulated ETH.

The local blockchain runs at:

http://127.0.0.1:8545
🚀 Installation
1. Clone the repository
git clone <repository-url>
cd Freelance-Payment-Escrow-Blockchain
2. Install dependencies
npm install
3. Compile the contract
npx hardhat compile
4. Run tests
npx hardhat test
🚀 Deployment

Start the local blockchain:

npx hardhat node

Open another terminal:

npx hardhat run scripts/deploy.js --network localhost

Example deployment output:

Deployer: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

Arbitrator: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8

FreelanceEscrow deployed to:
0x5FbDB2315678afecb367f032d93F642f64180aa3

The displayed address is the deployed smart contract address for the local blockchain instance.

🧪 Remix Simulation

The contract can also be tested using Remix.

Steps
Open Remix IDE.
Create FreelanceEscrow.sol.
Paste the smart contract.
Select the appropriate Solidity compiler.
Compile the contract.
Open Deploy & Run Transactions.
Connect to the local Hardhat provider.
Select a client account.
Deploy the contract.
Create an escrow.
Deposit simulated ETH.
Switch to the freelancer account.
Start the work.
Submit the work.
Switch back to the client.
Approve the work.
Verify the final escrow state.
Verify the contract balance.
Inspect emitted events.

No real cryptocurrency is required for local simulation.

📸 Screenshots / Proof

Recommended evidence:

Screenshot	Demonstrates
Project Structure	Repository organization
Solidity Contract	Smart contract implementation
Compilation	Contract successfully compiled
Hardhat Tests	Automated testing
Local Blockchain	Local blockchain execution
Deployment	Contract deployment
Escrow Creation	Project creation
Funding	Funds locked in escrow
Escrow Details	Contract state
Access Control Test	Unauthorized action rejected
Event Logs	Transparent transaction history
GitHub Repository	Project proof of work
📈 Example Escrow Lifecycle
Client
  |
  | Create Escrow
  v
CREATED
  |
  | Deposit 1 ETH
  v
FUNDED
  |
  | Freelancer starts
  v
IN_PROGRESS
  |
  | Freelancer submits
  v
SUBMITTED
  |
  | Client approves
  v
COMPLETED
  |
  | Payment
  v
FREELANCER
🌍 Industry Relevance

Blockchain escrow can be applied to:

Freelance marketplaces
Gig economy platforms
Remote work platforms
Software outsourcing
B2B contracts
Digital service marketplaces
Cross-border payments
Online professional services
Business Benefits
Reduced trust dependency
Automated settlement
Transparent payment history
Reduced intermediary dependency
Lower operational overhead
Global accessibility
Immutable transaction records
Programmable dispute handling
⚠️ Limitations

This project is an educational prototype and has several limitations.

Work verification is not automated.
The smart contract cannot independently determine whether submitted work is actually correct.
The arbitrator model introduces some centralized trust.
Legal agreements are not represented on-chain.
Cryptocurrency price volatility can affect real-world payments.
Production deployment would require a comprehensive security audit.
Real-world identity verification and compliance are outside the current scope.
🔮 Future Improvements

Possible future enhancements include:

Multi-milestone escrow
Deadline-based automatic refunds
Reputation system
Decentralized dispute resolution
DAO-based arbitration
Stablecoin payments
NFT-based project agreements
IPFS-based work submission
Decentralized identity
Email / notification integration
React dashboard
MetaMask integration
Transaction history dashboard
Gas optimization
Upgradeable contract architecture
Formal security auditing
Public testnet deployment
🎓 Learning Outcomes

Through this project, the following concepts were practically implemented:

Solidity smart contract development
Ethereum blockchain architecture
Smart contract state management
Role-based access control
Payable functions
Ether transfers
Events
Modifiers
Structs
Enums
Mappings
Transaction handling
Automated testing
Hardhat development
Local blockchain simulation
Web3 development concepts
Smart contract security
Git and GitHub workflow
🧑‍💻 Development Workflow
Requirement Analysis
        ↓
Smart Contract Design
        ↓
Solidity Implementation
        ↓
Compilation
        ↓
Automated Testing
        ↓
Local Blockchain Deployment
        ↓
Remix Simulation
        ↓
Security Testing
        ↓
Documentation
        ↓
GitHub Repository
🧾 Sample Git Workflow
git init

git add .

git commit -m "Initial project setup"

git branch -M main

git remote add origin <repository-url>

git push -u origin main

Suggested development commits:

Add escrow smart contract structure
Implement client funding logic
Add freelancer work submission
Implement secure payment release
Add cancellation and refund flow
Add dispute management
Add Hardhat tests
Add Remix simulation screenshots
Complete README and documentation
🔬 Educational Scope

This project is developed as a blockchain course and proof-of-work project.

The implementation focuses on understanding how blockchain technology can be used to create programmable financial agreements between parties without requiring a traditional centralized payment intermediary.

The local Hardhat blockchain and simulated ETH environment allow the complete development and testing process without spending real cryptocurrency.

📌 Project Status
Smart Contract              ✅
Escrow Creation             ✅
Fund Locking                ✅
Role-Based Access Control   ✅
Work Submission             ✅
Payment Release Logic       ✅
Refund Logic                ✅
Dispute Logic               ✅
Events                      ✅
Hardhat Testing             ✅
Local Blockchain            ✅
Remix Simulation            ✅
Frontend                    🔄 Optional
Public Testnet              🔄 Optional
👨‍💻 Author

Kishor Kumar L

Blockchain Development | Solidity | Smart Contracts | Web3 | Ethereum

⭐ Conclusion

The Smart Contract-Based Freelance Payment Escrow System demonstrates how blockchain technology can transform traditional freelance payment workflows by replacing manual trust-based settlement with transparent, programmable smart contract logic.

By locking funds on-chain and releasing them only when predefined conditions are satisfied, the system provides a foundation for secure, transparent, and automated freelance payments.

This project serves as a practical demonstration of Solidity, Ethereum-compatible smart contracts, decentralized applications, blockchain security, automated testing, and Web3 development.