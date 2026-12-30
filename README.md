# PaperTrail – Order Tracking System

PaperTrail is an order-tracking application for document-processing services. It helps operations teams monitor orders, manage workflow stages, identify urgent cases, and lets customers check their order status.

**Live application:** https://papertrail-bgni.onrender.com  
**GitHub repository:** https://github.com/Manish1234556/papertrail

## Tech Stack

- **Frontend:** Next.js, React, TypeScript
- **Backend:** Next.js API Routes
- **Database:** SQLite
- **ORM:** Prisma
- **Styling:** CSS
- **Testing:** Node.js built-in test runner
- **Deployment:** Render

## Features

### 1. Operations Dashboard
- View orders with their reference, customer name, stage, due date and needed-by date.
- Identify late and at-risk orders.
- Filter orders by stage, late or at risk.
- View summary counts for open, late, at-risk and on-hold orders.

### 2. Order Management
- Move an order to its next workflow stage.
- Put an order on hold with a mandatory reason.
- Resume an order to its previous stage.
- Validate stage transitions on the server.
- Confirm before marking an order as delivered.

### 3. Order History
- Track what changed, when it changed and who made the change.
- Record previous and new values for order updates.

### 4. Customer Tracking
- Customers can check their order using their reference number and email address.
- Display the current status and progress in simple language.
- Keep internal information, hold reasons and operational history hidden from customers.

### 5. Pick My 10
- Rank the most urgent open orders for the operations lead.
- Calculate spare working days using the earliest applicable deadline and the number of stages remaining.
- Show a reason and suggested next step for each selected order.
- Include on-hold orders in the same ranking, with **Resolve the hold** as their next step.

### 6. Assistant
- A keyword-based assistant that answers questions about late, at-risk, on-hold, priority and individual orders.
- Does not use an external AI service or API.

## Business Rules

### Service-Level Targets

| Service | SLA |
|---|---:|
| Police Certificate | 10 working days |
| Apostille | 7 working days |
| Fingerprinting | 3 working days |

### Due Date Calculation
- Due dates are calculated using Monday–Friday working days.
- Day 1 is the first working day after the order's received date.
- Weekends are excluded; public holidays are not currently accounted for.
- The application uses Monday, 11 January 2027 as its reference date.

### Workflow Stages

Received → Documents checked → Submitted → Issued → Delivered

Orders follow this sequence. An order can be placed on hold from any non-delivered stage, and resuming it restores its previous stage.

### Hold Behaviour
- A hold reason is mandatory.
- The previous workflow stage is stored and restored when the hold ends.
- The SLA due date continues to run while an order is on hold.

### Order Status
- **Late:** The due date has passed and the order is not delivered.
- **At risk:** The due date is today or within the next two working days.
- **On track:** The due date is beyond the at-risk window.
- Delivered orders are excluded from these active status classifications.

### Data Handling
- Emails are trimmed and converted to lowercase during data loading.
- Potential duplicate orders are flagged rather than automatically deleted.
- Orders with different reference numbers remain separate records.

## Part 2 – Selecting the 10 Most Urgent Orders

The selection algorithm calculates **spare working days** for each open order:

**Spare days = Working days until the earliest applicable deadline − Stages remaining**

The earliest applicable deadline considers both the internal SLA due date and the customer's needed-by date. Orders with fewer spare working days receive higher priority.

Each selected order includes a reason for its priority and a suggested next step. On-hold orders remain in the ranking, with "Resolve the hold" as their next step.

**A potential weakness:** An order with an external authority delay may rank highly even when the operations team cannot make immediate progress, while another order with more spare days may be easier to complete.

**What I would ask the operations lead:** How long does each stage typically take? Are there external dependencies or blocked orders? How should customer deadlines be balanced against internal SLA targets?

## Testing

The application includes six automated tests covering key business rules, including:
- Working-day calculations.
- Due-date calculation.
- Workflow stage validation.
- Hold and resume behaviour.
- Order priority calculations.

Run the tests using `npm test`.

## Running the Application

After cloning, run these (Node 20+):

```bash
npm install
npm test
npm start
```

The application uses SQLite through Prisma. The database setup and sample-data loading are handled by the project's existing setup rather than Prisma migration files.

## New Tool Used: Prisma

Prisma was the new tool used for this assignment. I used it to define the database schema and work with the SQLite database. During development, I used `prisma db push` to apply the schema to the database. This helped me understand how Prisma schema definitions are synchronised with a database and how this differs from using versioned migration files.

## Use of AI Tools

I used ChatGPT and Claude as development assistants to break down the requirements, discuss database design and business rules, and review edge cases. I reviewed the suggestions and made implementation decisions based on the assignment requirements.

## Limitations and Future Improvements

- No authentication or role-based access control.
- No rate limiting on customer tracking.
- No API-level or page-level automated tests.
- Public holidays are not included in working-day calculations.
- The SLA clock does not pause during holds.
- Hosted data may reset depending on the deployment's storage configuration.
- The assistant is keyword-based rather than powered by an LLM.

## Development Time

About 5 hours.

---

*Globeia Engineering Internship Take-Home Assignment – December 2026*
