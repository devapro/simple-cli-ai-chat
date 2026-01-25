# Analytics Agent - Usage Guide

This guide provides detailed instructions and examples for using the Analytics Agent.

## Quick Start

1. **Start the application**
   ```bash
   npm start
   ```

2. **Load your data**
   ```
   /load
   ```

3. **Ask questions about your data**
   ```
   What error occurs most frequently?
   ```

## Step-by-Step Tutorial

### 1. Preparing Your Data

Place CSV files in the `data` folder. The agent supports:

- **Delimiters**: Comma, semicolon, tab, pipe
- **Encodings**: UTF-8 (recommended), UTF-16, ASCII, Windows-1251
- **File size**: Up to 1GB per file

Example CSV structure:
```csv
timestamp,user_id,action,status
2024-01-15 10:00:00,user_001,login,success
2024-01-15 10:05:00,user_002,login,failed
2024-01-15 10:10:00,user_001,checkout,success
```

### 2. Loading Data

```
You > /load
```

The agent will:
- Scan the `data` folder for CSV files
- Parse each file automatically
- Detect delimiters and encodings
- Validate data structure
- Report any warnings or errors

Output example:
```
📂 Loading 2 CSV file(s)...

✓ sample_errors.csv
  Rows: 15, Columns: 5

✓ sample_funnel.csv
  Rows: 25, Columns: 4

Summary: 2 loaded, 0 failed
```

### 3. Exploring Your Data

#### List all datasets
```
You > /datasets
```

Output:
```
📊 Loaded datasets:

• sample_errors.csv
  Rows: 15, Columns: 5

• sample_funnel.csv
  Rows: 25, Columns: 4
```

#### View dataset details
```
You > /info sample_errors.csv
```

Output:
```
📊 Dataset: sample_errors.csv

Rows: 15
Columns (5): timestamp, error_type, error_message, severity, user_id
Data types: {
  "timestamp": "date",
  "error_type": "string",
  "error_message": "string",
  "severity": "string",
  "user_id": "string"
}

Sample data (first 3 rows):
Row 1: {"timestamp":"2024-01-15 10:23:15","error_type":"ConnectionError",...}
Row 2: {"timestamp":"2024-01-15 10:25:42","error_type":"ValidationError",...}
Row 3: {"timestamp":"2024-01-15 10:28:33","error_type":"ConnectionError",...}
```

## Example Queries

### Error Analysis

#### Find most common errors
```
You > What error occurs most frequently?
```

Expected AI response (example):
```
Based on the sample_errors.csv dataset, the most frequent error is:

1. ConnectionError - 7 occurrences (46.67%)
   Message: "Failed to connect to database"
   Severity: HIGH

2. ValidationError - 5 occurrences (33.33%)
   Various validation issues (email, password, phone)
   Severity: MEDIUM/LOW

3. TimeoutError - 2 occurrences (13.33%)
   Message: "Request timeout after 30s"
   Severity: HIGH

4. AuthError - 2 occurrences (13.33%)
   Message: "Invalid credentials"
   Severity: MEDIUM

The ConnectionError is the most critical issue, affecting nearly half of all error events.
```

#### Analyze errors by severity
```
You > Show me error distribution by severity
```

#### Filter specific error types
```
You > How many ValidationError occurred?
```

### Funnel Analysis

#### Find drop-off points
```
You > Where do users drop off in the funnel?
```

Expected AI response (example):
```
Analyzing the sample_funnel.csv dataset, here's the funnel breakdown:

Step 1: landing_page
- Users: 10
- Conversion to next step: 80%
- Drop-off: 2 users (20%)

Step 2: signup_page
- Users: 8
- Conversion to next step: 62.5%
- Drop-off: 3 users (37.5%)

Step 3: signup_form
- Users: 5
- Conversion to next step: 60%
- Drop-off: 2 users (40%)

Step 4: confirmation
- Users: 3
- Final conversion rate: 30%

Biggest drop-off point: signup_page → signup_form (37.5% drop-off)
This indicates users are viewing the signup page but not completing the form.
```

#### Calculate conversion rates
```
You > What is the overall conversion rate?
```

#### Identify user paths
```
You > Show me how many users completed the entire funnel
```

### Statistical Analysis

#### Basic statistics
```
You > Calculate statistics for the severity column
```

#### Find outliers
```
You > Are there any outliers in the data?
```

#### Correlation analysis
```
You > Is there a correlation between error_type and severity?
```

### Pattern Detection

#### Identify trends
```
You > What patterns exist in the error data?
```

#### Time-based analysis
```
You > How do errors change over time?
```

#### Behavioral patterns
```
You > Find common sequences in user behavior
```

### Russian Language Support

The agent fully supports Russian queries:

```
You > Какая ошибка чаще всего встречается?
```

```
You > Где больше всего пользователей теряется?
```

```
You > Покажи статистику по колонке severity
```

## Advanced Usage

### Multi-file Analysis

When multiple CSV files are loaded, the agent can analyze them together:

```
You > Compare error rates between the two datasets
```

```
You > Are there common users in both files?
```

### Follow-up Questions

The agent maintains context, allowing follow-up questions:

```
You > What error occurs most frequently?
AI > ConnectionError occurs most frequently (7 times, 46.67%)

You > What is the severity of that error?
AI > ConnectionError has HIGH severity

You > Which users experienced it?
AI > Users: user_001, user_003, user_006, user_009, user_012, user_015
```

### Complex Queries

```
You > For users who experienced ConnectionError, what other errors did they encounter?
```

```
You > What percentage of HIGH severity errors are ConnectionError?
```

```
You > Group errors by hour and show distribution
```

## Tips for Better Results

1. **Be specific**: Include column names or specific metrics you want
   - Good: "Calculate average for response_time column"
   - Better than: "Show me averages"

2. **Use natural language**: No need for technical syntax
   - "How many users completed signup?" works just as well as
   - "COUNT DISTINCT user_id WHERE step = 'confirmation'"

3. **Ask follow-up questions**: Build on previous answers
   - The agent remembers context within a session

4. **Explore the data first**: Use `/info` to understand your dataset structure

5. **Start simple**: Begin with basic questions, then drill down

## Common Use Cases

### E-commerce Analytics
- Track funnel conversion rates
- Identify cart abandonment points
- Analyze checkout completion rates

### Error Monitoring
- Find most common errors
- Identify error patterns
- Track error severity distribution
- Monitor error trends over time

### User Behavior Analysis
- Identify drop-off points
- Track user journeys
- Analyze session patterns
- Calculate engagement metrics

### Performance Monitoring
- Detect anomalies
- Track trends
- Calculate percentiles
- Identify outliers

## Troubleshooting

### Agent doesn't understand the query
- Rephrase using simpler language
- Be more specific about which dataset or column
- Use `/info` to verify column names

### Incorrect results
- Verify data quality with `/info`
- Check for missing values or inconsistencies
- Ensure column data types are correct

### Slow responses
- Large datasets may take longer to process
- Consider filtering data before analysis
- Use more specific queries

## Session Management

### Starting fresh
```
/clear  # Clear screen but keep data loaded
```

### Reloading data
```
/load   # Reload all CSV files from data folder
```

### Exiting
```
/exit   # or /quit
```

## Best Practices

1. **Data preparation**: Clean your CSV files before loading
2. **Consistent naming**: Use clear, descriptive column names
3. **Documentation**: Keep notes on what each CSV file contains
4. **Incremental analysis**: Start broad, then narrow down
5. **Validate results**: Cross-check important findings

## Next Steps

- Explore the sample datasets to understand capabilities
- Load your own data and experiment with queries
- Combine multiple analyses for deeper insights
- Use findings to drive decision-making

For more information, see:
- [README.md](README.md) - Installation and setup
- [ANALYTICS_AGENT.md](ANALYTICS_AGENT.md) - Full requirements specification
- [data/README.md](data/README.md) - Sample data documentation
