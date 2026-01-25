# Quick Dataset Reference

## Overview
10 sample datasets, 277 total rows (including headers), covering diverse business scenarios.

## At a Glance

| # | Dataset | Rows | Key Columns | Best For |
|---|---------|------|-------------|----------|
| 1 | **sample_errors.csv** | 15 | error_type, severity, user_id | Debugging, error frequency |
| 2 | **sample_funnel.csv** | 25 | step, user_id, event | Conversion analysis |
| 3 | **ecommerce_transactions.csv** | 25 | category, price, payment_method, status | Sales analysis, revenue |
| 4 | **website_analytics.csv** | 30 | page_url, device_type, referrer, bounce | Traffic analysis |
| 5 | **performance_metrics.csv** | 30 | endpoint, response_time_ms, cpu_usage | Performance monitoring |
| 6 | **customer_feedback.csv** | 25 | rating, category, sentiment (Russian+English) | Satisfaction analysis |
| 7 | **daily_metrics.csv** | 30 | date, revenue, active_users, conversion_rate | Trend analysis, KPIs |
| 8 | **user_sessions.csv** | 25 | duration, pages_visited, converted | Behavior analysis |
| 9 | **ab_test_results.csv** | 30 | variant, converted, page_load_time | A/B testing |
| 10 | **server_logs.csv** | 30 | severity, service, user_impact | System monitoring |

## Quick Query Examples

### 1 Minute Queries (Frequency)
```
What error occurs most frequently?
→ ConnectionError (46.67%)

Which payment method is most popular?
→ credit_card (most common)

What is the average rating?
→ Calculate from customer_feedback.csv
```

### 5 Minute Queries (Analysis)
```
Where do users drop off in the funnel?
→ Biggest drop: signup_page → signup_form

Which product category generates most revenue?
→ Aggregate ecommerce_transactions.csv by category

Compare conversion rates by device type
→ Join website_analytics + user_sessions
```

### 10 Minute Queries (Deep Dive)
```
Is there correlation between page load time and conversion?
→ Analyze ab_test_results.csv

How do server errors impact user experience?
→ Cross-reference server_logs + performance_metrics

What characteristics predict high customer satisfaction?
→ Multi-factor analysis of customer_feedback.csv
```

## Common Analysis Patterns

### Pattern 1: Top N Analysis
```sql
-- Example: Top 3 product categories by revenue
SELECT category, SUM(price * quantity) as revenue
FROM ecommerce_transactions
GROUP BY category
ORDER BY revenue DESC
LIMIT 3
```
**Natural Language**: "Show me the top 3 product categories by revenue"

### Pattern 2: Time Series Trends
```sql
-- Example: Daily revenue trend
SELECT date, total_revenue
FROM daily_metrics
ORDER BY date
```
**Natural Language**: "Show me the trend in revenue over time"

### Pattern 3: Conversion Funnel
```sql
-- Example: Calculate funnel drop-off
SELECT step,
       COUNT(DISTINCT user_id) as users,
       conversion_rate
FROM funnel_analysis
GROUP BY step
```
**Natural Language**: "Calculate conversion rates at each funnel step"

### Pattern 4: Correlation Analysis
```sql
-- Example: Response time vs CPU usage
SELECT response_time_ms, cpu_usage
FROM performance_metrics
WHERE endpoint = '/api/orders'
```
**Natural Language**: "Is there correlation between CPU usage and response time?"

### Pattern 5: Outlier Detection
```sql
-- Example: Find slow responses
SELECT * FROM performance_metrics
WHERE response_time_ms > (AVG + 2*STDDEV)
```
**Natural Language**: "Find performance outliers in response times"

## Dataset Relationships

### Can Be Joined
- **website_analytics** ↔ **user_sessions** (via session_id or user_id)
- **ecommerce_transactions** ↔ **customer_feedback** (via user_id)
- **performance_metrics** ↔ **server_logs** (via timestamp)
- **daily_metrics** ↔ **ecommerce_transactions** (aggregate validation)

### Complementary Analysis
- **A/B test** results ↔ **user_sessions** (variant impact on behavior)
- **Server logs** ↔ **performance_metrics** (system health)
- **Customer feedback** ↔ **ecommerce_transactions** (satisfaction vs purchases)

## Data Characteristics

### Time Ranges
- **Intraday**: sample_errors, sample_funnel, ecommerce_transactions, website_analytics, performance_metrics, user_sessions, ab_test_results, server_logs
- **Multi-day**: daily_metrics (30 days), customer_feedback (1 day span)

### Data Quality
- ✅ **No duplicates**: All records are unique
- ✅ **Realistic patterns**: Includes trends, cycles, outliers
- ⚠️ **Intentional missing values**: Some fields null when not applicable
- ✅ **Multi-language**: customer_feedback includes Russian text
- ✅ **Varied data types**: Numeric, string, date, boolean

### Volume Characteristics
| Size | Datasets | Analysis Speed |
|------|----------|----------------|
| Small (15-25 rows) | 6 datasets | Instant |
| Medium (30 rows) | 4 datasets | < 1 second |
| **Total** | **277 rows** | **Very fast** |

## Usage Tips

### Load All Data
```
/load
```
Expected: 10 datasets loaded successfully

### Inspect Before Querying
```
/datasets               # List all
/info daily_metrics.csv # Details for one
```

### Start Simple
```
1. "How many rows are in ecommerce_transactions?"
2. "What columns does it have?"
3. "Show me a few sample rows"
```

### Build Complexity
```
1. "What is the most popular category?"
2. "Calculate total revenue by category"
3. "For the top category, what is the average order value?"
```

### Cross-Reference
```
"Do customers who leave negative feedback also have failed transactions?"
```

## Quick Wins

These queries work out of the box and produce interesting insights:

1. ✅ **Error Analysis**: "What error occurs most frequently?"
2. ✅ **Revenue Leader**: "Which product category has the highest revenue?"
3. ✅ **Conversion Winner**: "Which variant won the A/B test?"
4. ✅ **User Drop-off**: "Where do most users abandon the funnel?"
5. ✅ **Performance Issue**: "Which endpoint is slowest?"
6. ✅ **Growth Trend**: "Is the number of active users growing?"
7. ✅ **Device Performance**: "Do mobile or desktop users convert better?"
8. ✅ **Critical Errors**: "How many critical server events occurred?"
9. ✅ **Customer Satisfaction**: "What is the average customer rating?"
10. ✅ **Peak Load**: "When was the system under highest load?"

## Next Steps

1. **Load the data**: `/load`
2. **Pick a dataset**: Choose based on your interest
3. **Ask 3 questions**: Start with queries from this guide
4. **Explore further**: Use follow-up questions
5. **Try cross-dataset**: Combine multiple datasets

---

**📊 Ready to analyze? Start with `/load` and pick a quick win query!**

For detailed examples: [SAMPLE_DATA_GUIDE.md](SAMPLE_DATA_GUIDE.md)
For usage instructions: [USAGE_GUIDE.md](USAGE_GUIDE.md)
For full documentation: [README.md](README.md)
