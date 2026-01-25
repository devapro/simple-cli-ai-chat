# Sample Data Guide

This guide provides detailed information about the sample datasets and example queries you can run.

## Overview

The Analytics Agent includes **10 diverse sample datasets** covering different business scenarios:

| Dataset | Rows | Use Case |
|---------|------|----------|
| sample_errors.csv | 15 | Error tracking and debugging |
| sample_funnel.csv | 25 | Conversion funnel analysis |
| ecommerce_transactions.csv | 25 | E-commerce sales analysis |
| website_analytics.csv | 30 | Website traffic analysis |
| performance_metrics.csv | 30 | API/server performance monitoring |
| customer_feedback.csv | 25 | Customer satisfaction analysis |
| daily_metrics.csv | 30 | Business KPI time-series |
| user_sessions.csv | 25 | User behavior analysis |
| ab_test_results.csv | 30 | A/B testing experiments |
| server_logs.csv | 30 | Server event monitoring |

## Quick Start

1. Load all sample data:
   ```
   /load
   ```

2. See what's loaded:
   ```
   /datasets
   ```

3. Inspect a specific dataset:
   ```
   /info ecommerce_transactions.csv
   ```

4. Start asking questions!

---

## Dataset Details and Example Queries

### 1. sample_errors.csv - Error Tracking

**Scenario**: Application error logs for debugging

**Sample Questions**:

**Basic Frequency Analysis**:
```
What error occurs most frequently?
```
Expected: ConnectionError (7 occurrences, 46.67%)

**Severity Analysis**:
```
Show me the distribution of errors by severity
```
Expected: HIGH severity errors are most common

**User Impact**:
```
Which users experienced errors?
```

**Pattern Detection**:
```
Are there any time patterns in when errors occur?
```

**Russian Queries**:
```
Какая ошибка чаще всего встречается?
Покажи ошибки по уровню важности
```

---

### 2. sample_funnel.csv - Conversion Funnel

**Scenario**: User signup funnel tracking

**Sample Questions**:

**Funnel Analysis**:
```
Where do users drop off in the funnel?
```
Expected: Biggest drop-off between signup_page and signup_form

**Conversion Rates**:
```
Calculate conversion rates at each funnel step
```

**User Journey**:
```
How many users completed the entire funnel?
```
Expected: 3 users reached confirmation out of 10 total

**Drop-off Analysis**:
```
What percentage of users abandon at each step?
```

---

### 3. ecommerce_transactions.csv - Sales Data

**Scenario**: Online store transaction records

**Sample Questions**:

**Category Performance**:
```
What is the most popular product category?
```
Expected: Electronics with most transactions

**Revenue Analysis**:
```
Calculate total revenue by category
```

**Payment Methods**:
```
Which payment method is used most often?
```

**Transaction Success**:
```
How many transactions failed and why?
```
Expected: 3 failed transactions

**Customer Behavior**:
```
Which users made multiple purchases?
```

**Average Order Value**:
```
What is the average transaction value by category?
```

**Time Analysis**:
```
Show me transaction patterns by hour of day
```

---

### 4. website_analytics.csv - Traffic Analysis

**Scenario**: Website page view tracking with device and referrer data

**Sample Questions**:

**Device Analysis**:
```
What is the bounce rate by device type?
```
Expected: Mobile has higher bounce rate

**Traffic Sources**:
```
Which referrer drives the most traffic?
```

**Engagement Metrics**:
```
Show me average time on page by URL
```

**Browser Distribution**:
```
Which browser is most popular among users?
```

**Geographic Analysis**:
```
What countries generate the most traffic?
```

**Session Patterns**:
```
How many pages does an average user visit per session?
```

**Conversion Path**:
```
What is the typical path from landing page to checkout?
```

---

### 5. performance_metrics.csv - API Performance

**Scenario**: API endpoint monitoring with system metrics

**Sample Questions**:

**Response Time Analysis**:
```
Which endpoint has the slowest response time?
```
Expected: /api/orders during peak times

**Error Detection**:
```
Show me all 500 errors
```
Expected: 2 critical errors during high load

**Outlier Detection**:
```
Are there any performance outliers?
```

**Correlation Analysis**:
```
Is there a correlation between CPU usage and response time?
```

**Trend Analysis**:
```
How does response time trend throughout the day?
```

**Database Performance**:
```
Show me database query times vs total response times
```

**Peak Load Analysis**:
```
When was the system under highest load?
```

---

### 6. customer_feedback.csv - Customer Satisfaction

**Scenario**: Customer reviews and ratings (includes Russian text)

**Sample Questions**:

**Rating Distribution**:
```
What is the average rating by category?
```

**Sentiment Analysis**:
```
Show me distribution of positive, negative, and neutral feedback
```

**Category Performance**:
```
Which category has the lowest ratings?
```
Expected: Delivery and website have issues

**Response Metrics**:
```
What percentage of feedback has been responded to?
```

**Resolution Time**:
```
What is the average resolution time for feedback?
```

**Negative Feedback**:
```
Show me all negative feedback that hasn't been resolved
```

**Language Support**:
```
Покажи отзывы на русском языке
Show me Russian language feedback
```

**Trend Analysis**:
```
Are ratings improving or declining over time?
```

---

### 7. daily_metrics.csv - Business KPIs

**Scenario**: Daily business metrics time-series (30 days)

**Sample Questions**:

**Growth Trends**:
```
Show me the trend in active users over time
```
Expected: Growing from 1,250 to 2,690 users

**Revenue Analysis**:
```
Is revenue increasing or decreasing?
```
Expected: Steady growth

**Correlation Analysis**:
```
What is the correlation between new signups and revenue?
```

**Conversion Optimization**:
```
How has the conversion rate changed over time?
```

**Week-over-Week Growth**:
```
Calculate week-over-week growth in revenue
```

**Best Performance**:
```
Which day had the highest conversion rate?
```

**Multi-Metric Analysis**:
```
Show relationship between bounce rate and conversion rate
```

**Forecast**:
```
Based on the trend, what can we expect for next week?
```

---

### 8. user_sessions.csv - Session Behavior

**Scenario**: User session tracking with conversion data

**Sample Questions**:

**Session Duration**:
```
What is the average session duration?
```

**Conversion Analysis**:
```
What percentage of sessions result in conversion?
```
Expected: ~44% conversion rate

**Device Performance**:
```
Compare conversion rates by device type
```
Expected: Desktop has higher conversion

**Engagement Correlation**:
```
Is there a relationship between pages visited and conversion?
```

**Exit Page Analysis**:
```
Which exit page has the lowest conversion rate?
```

**Bounce Detection**:
```
What is the bounce rate?
```

**Optimization Insights**:
```
What characteristics do converting sessions have?
```

---

### 9. ab_test_results.csv - A/B Testing

**Scenario**: A/B test comparing two checkout page variants

**Sample Questions**:

**Variant Performance**:
```
Which variant performs better?
```
Expected: Variant B has higher conversion rate

**Conversion Comparison**:
```
What is the conversion rate for variant A vs B?
```

**Revenue Impact**:
```
Compare average purchase amounts between variants
```

**Page Speed**:
```
Is there a significant difference in page load times?
```
Expected: Variant B loads faster (~900ms vs ~1,300ms)

**Time to Convert**:
```
Which variant converts users faster?
```

**Statistical Significance**:
```
Are the results statistically significant?
```

**Funnel Metrics**:
```
Compare add-to-cart and checkout-started rates by variant
```

**ROI Calculation**:
```
If we switch to the winning variant, what's the expected revenue increase?
```

---

### 10. server_logs.csv - Server Monitoring

**Scenario**: Server event logs with severity levels

**Sample Questions**:

**Error Distribution**:
```
How many critical errors occurred?
```
Expected: 3 critical events

**Service Reliability**:
```
Which service had the most errors?
```

**User Impact**:
```
Show me events with high or critical user impact
```

**Severity Analysis**:
```
What is the distribution of severity levels?
```

**Incident Timeline**:
```
When did the DDoS attack occur?
```
Expected: Around 09:25:56

**Server Health**:
```
Which server had the most issues?
```

**Correlation with Performance**:
```
Do server errors correlate with performance degradation?
```
(Requires loading performance_metrics.csv too)

**Recovery Time**:
```
How long did it take to recover from critical errors?
```

---

## Cross-Dataset Analysis

When multiple datasets are loaded, you can ask questions that span datasets:

### E-commerce + Feedback
```
Are low ratings correlated with failed transactions?
Do customers who experienced transaction failures leave negative feedback?
```

### Performance + Server Logs
```
Do server errors cause performance degradation?
When performance_metrics shows errors, what do server_logs show?
```

### Website Analytics + Sessions
```
How does traffic source affect session duration?
Which referrers lead to the highest conversion rates?
```

### Daily Metrics + Transactions
```
Verify daily revenue from daily_metrics against sum of transactions
Are there discrepancies between the datasets?
```

### A/B Test + Sessions
```
Compare session behavior between A/B test variants
Does faster page load (variant B) lead to longer sessions?
```

---

## Advanced Analysis Examples

### Statistical Analysis
```
Calculate the standard deviation of response times
Find outliers in transaction amounts
What is the 95th percentile response time?
```

### Pattern Recognition
```
Are there any cyclical patterns in daily metrics?
Identify unusual spikes in error rates
Find recurring patterns in user behavior
```

### Cohort Analysis
```
Group users by their first transaction date
Compare behavior of desktop vs mobile users
Segment customers by transaction frequency
```

### Predictive Questions
```
Based on trends, predict next week's revenue
If conversion rate continues improving, what's the forecast?
Identify early warning signs of system issues
```

---

## Tips for Effective Analysis

### 1. Start Broad, Then Narrow
```
Step 1: "What are the key metrics in this dataset?"
Step 2: "What is the distribution of categories?"
Step 3: "Show me details for the top category"
```

### 2. Follow Up Questions
The agent maintains context:
```
You: "What is the most common error?"
AI: "ConnectionError (46.67%)"
You: "What is the severity of that error?"
AI: "HIGH severity"
You: "Which users experienced it?"
```

### 3. Combine Multiple Analyses
```
"Show me the top 3 product categories by revenue,
 then for each category show the most common payment method"
```

### 4. Use Specific Column Names
```
Good: "Calculate average response_time_ms by endpoint"
Better than: "Show me average times"
```

### 5. Ask for Visualizations
```
"What chart would best show the trend in daily revenue?"
"How should I visualize the A/B test results?"
```

---

## Testing Your Understanding

Try these progressively complex queries:

**Beginner**:
1. What is the total number of transactions?
2. Which device type is most common?
3. How many errors are HIGH severity?

**Intermediate**:
4. Calculate average order value by payment method
5. Show conversion rate by device type
6. Find all sessions longer than 30 minutes

**Advanced**:
7. Compare revenue trends between product categories
8. Identify correlation between page load time and conversion
9. Analyze the relationship between error rates and user activity

**Expert**:
10. Build a customer segmentation based on transaction patterns
11. Predict which sessions are likely to convert based on early behavior
12. Identify the optimal time of day for each product category

---

## Data Quality Notes

### Missing Values
Some datasets intentionally include missing values:
- `customer_feedback.csv`: Unresolved feedback has no `resolution_time_hours`
- `ab_test_results.csv`: Non-converted users have 0 for time_to_convert

### Realistic Patterns
The data includes realistic patterns:
- **Daily cycles**: Performance degrades during peak hours
- **User behavior**: Mobile users have higher bounce rates
- **Business trends**: Revenue grows over time
- **Outliers**: Performance metrics include deliberate anomalies

### Multi-Language Support
- `customer_feedback.csv` includes Russian text
- Test the agent's ability to handle Cyrillic characters
- Ask questions in Russian to test language support

---

## Next Steps

1. **Load the data**: Run `/load` to import all samples
2. **Explore**: Use `/info` on each dataset
3. **Ask questions**: Start with simple queries from this guide
4. **Experiment**: Try combining analyses across datasets
5. **Add your own**: Place your real CSV files in the data folder

For more information:
- [USAGE_GUIDE.md](USAGE_GUIDE.md) - Detailed usage instructions
- [README.md](README.md) - Project overview
- [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) - Extending the agent

---

**Ready to analyze? Load the data and start asking questions!**
