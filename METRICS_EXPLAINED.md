# Financial Metrics Explained

## 📊 Net ROI (Return on Investment)

### What is it?
Net ROI shows the **total profit** (or loss) from the real estate investment at a specific point in time.

### How is it calculated?

```typescript
Net ROI = Combined Future Value - Upfront Cash - Extra Repayments

Where:
  Combined Future Value = Cumulative Cashflow + House Value - Remaining Debt
  Upfront Cash = Down Payment + Fees (broker, notary, taxes, etc.)
  Extra Repayments = Sum of all extra principal payments made
```

### Step-by-Step Example:

Let's say after 10 years:
- **Cumulative Cashflow**: €30,000 (sum of all monthly cashflows after tax)
- **House Value**: €300,000 (property appreciated)
- **Remaining Debt**: €150,000 (still owe the bank)
- **Initial Investment**: €30,000 (down payment + fees)
- **Extra Repayments**: €60,000 (extra payments you made over the years)

```
Combined = €30,000 + €300,000 - €150,000 = €180,000
Net ROI = €180,000 - €30,000 - €60,000 = €90,000
```

**Interpretation:** You made a net profit of €90,000 on your initial €30,000 investment (300% return).

### Code Implementation:

```typescript
function calculateHorizonStats(params, monthly, years) {
  // 1. Sum all monthly cashflows
  const cumCF = monthly.rows
    .slice(0, monthsTarget)
    .reduce((sum, row) => sum + row.finalCFAfterReturn, 0);

  // 2. Calculate property value at end
  const houseBase = purchasePrice + additionalInvestment;
  const houseVal = houseBase * Math.pow(1 + valueIncreasePct, years);

  // 3. Get remaining loan balance
  const remaining = monthly.rows[monthsTarget - 1]?.closing ?? loanPrincipal;

  // 4. Sum all extra repayments
  const extraSum = monthly.rows
    .slice(0, monthsTarget)
    .reduce((sum, row) => sum + row.extraRepayment, 0);

  // 5. Calculate combined future value
  const combined = cumCF + houseVal - remaining;

  // 6. Calculate Net ROI
  const upfrontCashNeeded = downPayment + feesAmount;
  const net = combined - upfrontCashNeeded - extraSum;

  return { net, combined, ... };
}
```

---

## 💰 NPV (Net Present Value)

### What is it?
NPV tells you what the investment is worth **in today's money**, accounting for the time value of money (a dollar today is worth more than a dollar tomorrow).

### Why two versions?

#### **Version 1: Simple NPV** (Original)
```typescript
PV = Future Net ROI / (1 + r)^years
```
- Treats the final Net ROI as a single lump sum
- Simple but less accurate

#### **Version 2: NPV from Cashflows** (New & Better ✨)
```typescript
NPV = Sum of all discounted monthly cashflows + discounted terminal value - initial investment
```
- Discounts each month's cashflow individually
- Much more accurate for investment analysis

### Detailed Formula (NPV from Cashflows):

```
NPV = -Initial Investment 
      + CF₁/(1+r)¹ + CF₂/(1+r)² + ... + CFₙ/(1+r)ⁿ 
      + Terminal Value/(1+r)ⁿ

Where:
  r = monthly discount rate (annual rate / 12)
  CFᵢ = cashflow in month i (after tax and tax returns)
  Terminal Value = House Value - Remaining Debt
```

### Example:

Assume 3% annual discount rate (0.25% monthly):

**Month 1:** Cashflow = -€500
```
Discounted = -€500 / (1.0025)¹ = -€498.75
```

**Month 2:** Cashflow = -€450
```
Discounted = -€450 / (1.0025)² = -€447.75
```

**...continue for all months...**

**Month 240 (20 years):** Cashflow = €200 + Terminal Value €150,000
```
Discounted = €150,200 / (1.0025)²⁴⁰ = €82,534
```

**NPV = Sum of all discounted values - Initial Investment**

### Interpretation:
- **NPV > 0**: Investment creates value (good!)
- **NPV = 0**: Break-even (investment equals opportunity cost)
- **NPV < 0**: Loses value compared to alternative investments (bad)

### Code Implementation:

```typescript
export function calculateNPVFromCashflows(params, monthly, years) {
  const monthsTarget = Math.min(years * 12, monthly.rows.length);
  const r = params.bankInterestPct / 12; // Monthly discount rate

  // Discount each monthly cashflow
  let npv = 0;
  for (let i = 0; i < monthsTarget; i++) {
    const cf = monthly.rows[i].finalCFAfterReturn;
    npv += cf / Math.pow(1 + r, i + 1);
  }

  // Add discounted terminal value
  const houseVal = houseBase * Math.pow(1 + valueIncreasePct, years);
  const remaining = monthly.rows[monthsTarget - 1]?.closing ?? 0;
  const terminalValue = houseVal - remaining;
  npv += terminalValue / Math.pow(1 + r, monthsTarget);

  // Subtract initial investment
  npv -= downPayment + feesAmount;

  return npv;
}
```

---

## 🎯 IRR (Internal Rate of Return)

### What is it?
IRR is the **annualized rate of return** that makes NPV = 0. It's the most important metric for comparing investments!

### In Simple Terms:
"If I put my money in a savings account, what interest rate would I need to get the same result?"

### Mathematical Definition:
IRR is the rate (r) that solves:
```
0 = -Initial Investment + CF₁/(1+r)¹ + CF₂/(1+r)² + ... + CFₙ/(1+r)ⁿ + Terminal/(1+r)ⁿ
```

There's no algebraic solution, so we use **Newton-Raphson method** (iterative numerical approximation).

### Example:

Let's say your cashflows are:
- **Year 0**: -€30,000 (initial investment)
- **Year 1-10**: Various monthly cashflows
- **Year 10**: +€150,000 (sell property, final cashflow)

If IRR = 8.5%, this means:
> "This investment is equivalent to getting 8.5% annual return in a bank account"

### How to interpret IRR:

```
IRR > 15%     → Excellent investment! 🎉
IRR > 10%     → Very good investment ✅
IRR > 5%      → Decent investment (beats inflation)
IRR > 3%      → Okay (bank interest rate)
IRR < 3%      → Questionable (might as well keep money in bank)
IRR < 0%      → Losing money ❌
```

### Comparison with alternatives:
- **Savings account**: ~2-3% annual
- **Stock market (S&P 500)**: ~10% annual historically
- **Bonds**: ~3-5% annual
- **Real estate**: Target 8-12% IRR

### Code Implementation:

```typescript
export function calculateIRR(params, monthly, years) {
  // Build cashflow array
  const cashflows = [
    -(downPayment + feesAmount),  // Initial investment (negative)
    ...monthly.rows.map(row => row.finalCFAfterReturn),
    // Add terminal value to last month
  ];

  // Newton-Raphson method
  let rate = 0.1 / 12; // Initial guess: 10% annual
  
  for (let iter = 0; iter < maxIterations; iter++) {
    // Calculate NPV at current rate
    let npv = 0;
    let dnpv = 0; // Derivative
    
    for (let i = 0; i < cashflows.length; i++) {
      npv += cashflows[i] / Math.pow(1 + rate, i);
      dnpv -= (i * cashflows[i]) / Math.pow(1 + rate, i + 1);
    }
    
    // Check if close enough to zero
    if (Math.abs(npv) < tolerance) {
      return Math.pow(1 + rate, 12) - 1; // Convert to annual
    }
    
    // Newton-Raphson update
    rate = rate - npv / dnpv;
  }
  
  return null; // Didn't converge
}
```

---

## ⏱️ Payback Period

### What is it?
The number of months (or years) until you **recover your initial investment** from the cumulative cashflows.

### How is it calculated?

```typescript
Payback Period = First month where cumulative cashflow >= initial investment
```

### Step-by-Step:

```
Initial Investment: €30,000

Month 1:  CF = -€500   → Cumulative = -€30,500 (still negative)
Month 2:  CF = -€450   → Cumulative = -€30,950 (worse)
Month 3:  CF = -€400   → Cumulative = -€31,350
...
Month 180: CF = €100   → Cumulative = -€1,200
Month 181: CF = €150   → Cumulative = -€1,050
Month 182: CF = €150   → Cumulative = -€900
...
Month 240: CF = €200   → Cumulative = €50  ✅ POSITIVE!

Payback Period = 240 months = 20 years
```

### Interpretation:

- **Short payback** (5-10 years): Quick recovery, lower risk
- **Medium payback** (10-20 years): Typical for real estate
- **Long payback** (>20 years): Risky, relies heavily on property appreciation
- **No payback** (never positive): Investment loses money on cashflow alone

### Important Notes:

⚠️ **Payback period has limitations:**
- Doesn't consider time value of money (NPV does)
- Doesn't show profitability after payback (IRR does)
- Only useful as a **liquidity risk** indicator

### Better metric: **Discounted Payback Period**
Same concept but using discounted cashflows (we haven't implemented this yet).

### Code Implementation:

```typescript
export function calculatePaybackPeriod(params, monthly) {
  const initialInvestment = downPayment + feesAmount;
  let cumulativeCF = -initialInvestment;

  for (let i = 0; i < monthly.rows.length; i++) {
    cumulativeCF += monthly.rows[i].finalCFAfterReturn;
    
    if (cumulativeCF >= 0) {
      return i + 1; // Month number (1-indexed)
    }
  }

  return null; // Not paid back within horizon
}
```

---

## 📈 How They Work Together

### Decision Framework:

1. **Net ROI** → "How much money will I make?"
   - Absolute dollar amount

2. **NPV** → "Is it worth it compared to other investments?"
   - Considers time value of money
   - Use this for accept/reject decisions

3. **IRR** → "What's my rate of return?"
   - Best for comparing different investments
   - Easy to understand (like interest rate)

4. **Payback Period** → "How quickly do I get my money back?"
   - Risk assessment
   - Liquidity consideration

### Example Decision Making:

**Investment A:**
- Net ROI: €100,000
- NPV: €45,000
- IRR: 12%
- Payback: 15 years

**Investment B:**
- Net ROI: €80,000
- NPV: €52,000
- IRR: 14%
- Payback: 12 years

**Which is better?**
- Investment B! Higher NPV and IRR, faster payback
- Even though Net ROI is lower, the return rate is better

---

## 🎓 Real-World Application

### For a €250,000 property with typical parameters:

**Expected Results:**
```
Net ROI (20 years):     €120,000 - €180,000
NPV (20 years):         €50,000 - €90,000
IRR:                    8% - 12%
Payback Period:         12 - 18 years
```

**What makes it better or worse?**

**Better IRR/NPV:**
- ✅ Higher rent relative to price
- ✅ Lower interest rates
- ✅ Higher property appreciation
- ✅ Lower maintenance costs
- ✅ Tax benefits (depreciation)

**Worse IRR/NPV:**
- ❌ High vacancy rate
- ❌ High interest rates
- ❌ Declining property values
- ❌ High maintenance
- ❌ High property taxes

---

## 💡 Key Takeaways

1. **Net ROI** = Simple profit calculation (future value - costs)
2. **NPV** = Profit in today's money (accounts for time value)
3. **IRR** = Your actual rate of return (most important!)
4. **Payback Period** = Risk/liquidity measure

### Rule of Thumb:
- Always look at **NPV** and **IRR** together
- Use **Payback Period** to assess risk
- **Net ROI** is easy to understand but less sophisticated

### Investment Decision:
```
IF NPV > 0 AND IRR > (target rate) AND Payback < acceptable time
THEN → Good Investment! ✅
```

For real estate, a target IRR of **8-10%** is generally considered good, and **12%+** is excellent!

---

## 🔍 Where to Find These in the App

1. Open the calculator
2. Go to **"Results"** tab
3. Scroll to **"Key Figures"** section
4. Look for **"Advanced Metrics"** subsection

You'll see:
- Net ROI (horizon) - in the main metrics
- NPV from cashflows - new metric
- IRR (Internal Rate of Return) - new metric
- Payback period - new metric

Try changing parameters and watch how they affect these metrics!

