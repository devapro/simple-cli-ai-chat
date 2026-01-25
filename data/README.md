# Data Folder

This folder contains CSV files for analysis.

## Sample Files

The following sample files are included:

### 1. sample_errors.csv
**Error log data** - 15 rows

Columns:
- `timestamp`: When the error occurred
- `error_type`: Type of error (ConnectionError, ValidationError, etc.)
- `error_message`: Description of the error
- `severity`: Error severity level (HIGH, MEDIUM, LOW)
- `user_id`: User who encountered the error

### 2. sample_funnel.csv
**User funnel/journey data** - 25 rows

Columns:
- `timestamp`: When the event occurred
- `user_id`: User identifier
- `step`: Funnel step (landing_page, signup_page, signup_form, confirmation)
- `event`: Event type (view, submit)

### 3. ecommerce_transactions.csv
**E-commerce transaction data** - 25 rows

Columns:
- `transaction_id`: Unique transaction identifier
- `user_id`: Customer identifier
- `timestamp`: When the transaction occurred
- `product_category`: Product category (Electronics, Clothing, Books, Home)
- `product_name`: Product name
- `quantity`: Number of items purchased
- `price`: Price per item
- `payment_method`: Payment method used (credit_card, paypal, debit_card, apple_pay)
- `status`: Transaction status (completed, failed, pending)

### 4. website_analytics.csv
**Website page view analytics** - 30 rows

Columns:
- `session_id`: Session identifier
- `user_id`: User identifier
- `timestamp`: Page view timestamp
- `page_url`: URL of the page viewed
- `time_on_page`: Time spent on page (seconds)
- `bounce`: Whether user bounced (true/false)
- `device_type`: Device used (desktop, mobile, tablet)
- `browser`: Browser used (chrome, safari, firefox, edge)
- `country`: User's country
- `referrer`: Traffic source (google, facebook, direct, etc.)

### 5. performance_metrics.csv
**API performance and server metrics** - 30 rows

Columns:
- `timestamp`: Metric collection time
- `endpoint`: API endpoint
- `response_time_ms`: Response time in milliseconds
- `status_code`: HTTP status code
- `method`: HTTP method (GET, POST)
- `user_count`: Number of active users
- `cpu_usage`: CPU usage percentage
- `memory_usage_mb`: Memory usage in MB
- `database_query_time_ms`: Database query time

### 6. customer_feedback.csv
**Customer feedback and ratings** - 25 rows (includes Russian text)

Columns:
- `feedback_id`: Feedback identifier
- `user_id`: User who provided feedback
- `timestamp`: When feedback was submitted
- `rating`: Rating (1-5 stars)
- `category`: Feedback category (product_quality, delivery, customer_service, website)
- `feedback_text`: Feedback text (English and Russian)
- `responded`: Whether responded to (true/false)
- `resolution_time_hours`: Time to resolve (hours)
- `sentiment`: Sentiment analysis (positive, negative, neutral)

### 7. daily_metrics.csv
**Daily business metrics time-series** - 30 rows

Columns:
- `date`: Date
- `active_users`: Number of active users
- `new_signups`: New user signups
- `total_revenue`: Total revenue
- `transactions`: Number of transactions
- `avg_order_value`: Average order value
- `bounce_rate`: Bounce rate percentage
- `conversion_rate`: Conversion rate percentage
- `page_views`: Total page views

### 8. user_sessions.csv
**User session behavior data** - 25 rows

Columns:
- `session_id`: Session identifier
- `user_id`: User identifier
- `start_time`: Session start time
- `end_time`: Session end time
- `duration_minutes`: Session duration
- `pages_visited`: Number of pages visited
- `actions_performed`: Number of actions taken
- `device_type`: Device used (desktop, mobile, tablet)
- `exit_page`: Last page before exit
- `converted`: Whether user converted (true/false)

### 9. ab_test_results.csv
**A/B test experiment data** - 30 rows

Columns:
- `user_id`: User identifier
- `variant`: Test variant (A or B)
- `timestamp`: Test timestamp
- `converted`: Whether user converted (true/false)
- `time_to_convert_seconds`: Time to conversion
- `page_load_time_ms`: Page load time
- `clicks`: Number of clicks
- `add_to_cart`: Added to cart (true/false)
- `checkout_started`: Started checkout (true/false)
- `purchase_amount`: Purchase amount

### 10. server_logs.csv
**Server event logs** - 30 rows

Columns:
- `timestamp`: Event timestamp
- `server_id`: Server identifier
- `event_type`: Event type (info, warning, error)
- `severity`: Severity level (low, medium, high, critical)
- `message`: Log message
- `user_impact`: User impact level (none, low, medium, high, critical)
- `service`: Service name
- `response_code`: HTTP response code

## Adding Your Own Data

Simply place your CSV files in this folder and run the `/load` command in the Analytics Agent to load them.

Supported formats:
- Comma-separated (,)
- Semicolon-separated (;)
- Tab-separated
- UTF-8, UTF-16, ASCII, Windows-1251 encodings

## Example Queries by Dataset

Once data is loaded, you can ask questions like:

### Error Analysis (sample_errors.csv)
- "What error occurs most frequently?"
- "Show me errors by severity"
- "Which users had the most errors?"
- "Какая ошибка чаще всего встречается?"

### Funnel Analysis (sample_funnel.csv)
- "Where do users drop off?"
- "What is the conversion rate at each step?"
- "How many users completed the signup?"
- "Calculate the funnel conversion rates"

### E-commerce Analysis (ecommerce_transactions.csv)
- "What is the most popular product category?"
- "Which payment method is used most often?"
- "Show me failed transactions"
- "Calculate total revenue by category"
- "What is the average transaction value?"
- "Which users made multiple purchases?"

### Website Analytics (website_analytics.csv)
- "What is the average bounce rate by device type?"
- "Which referrer drives the most traffic?"
- "Show me average time on page by URL"
- "Which browser is most popular?"
- "What percentage of traffic is mobile vs desktop?"
- "Which countries have the highest engagement?"

### Performance Analysis (performance_metrics.csv)
- "Which endpoint has the slowest response time?"
- "Are there any performance outliers?"
- "Show me correlation between CPU usage and response time"
- "When did the errors occur?"
- "What is the trend in response times?"
- "Which endpoints returned 500 errors?"

### Customer Feedback Analysis (customer_feedback.csv)
- "What is the average rating by category?"
- "Show me negative feedback"
- "How many feedbacks are unresolved?"
- "What is the average resolution time?"
- "Distribution of ratings"
- "Sentiment analysis summary"
- "Покажи отзывы на русском языке"

### Time Series Analysis (daily_metrics.csv)
- "Show me the trend in active users"
- "Is revenue increasing or decreasing?"
- "What is the correlation between signups and revenue?"
- "Calculate week-over-week growth"
- "What day had the highest conversion rate?"
- "Show me the trend in bounce rate over time"

### Session Behavior Analysis (user_sessions.csv)
- "What is the average session duration?"
- "How many sessions resulted in conversions?"
- "Compare conversion rates by device type"
- "What is the relationship between pages visited and conversion?"
- "Which exit page has the lowest conversion rate?"

### A/B Testing Analysis (ab_test_results.csv)
- "Which variant performs better?"
- "What is the conversion rate for variant A vs B?"
- "Compare average purchase amounts between variants"
- "Is there a significant difference in page load times?"
- "Which variant has faster time to convert?"
- "Show me the click-through rate by variant"

### Server Monitoring (server_logs.csv)
- "How many critical errors occurred?"
- "Which service had the most errors?"
- "Show me events with high user impact"
- "What is the distribution of severity levels?"
- "When did the DDoS attack occur?"
- "Which server had the most issues?"

### Cross-Dataset Analysis
When multiple datasets are loaded:
- "Are transaction failures related to server errors?"
- "Do performance issues correlate with bounce rates?"
- "Compare user behavior between converted and non-converted sessions"
- "Show relationship between feedback ratings and transaction success"
