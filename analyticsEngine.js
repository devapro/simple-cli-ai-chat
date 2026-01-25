/**
 * Analytics Engine Module
 * Provides statistical analysis and pattern detection capabilities
 */

class AnalyticsEngine {
  constructor() {
    this.data = {};
    this.context = [];
  }

  /**
   * Load dataset
   */
  loadData(name, parsedData) {
    this.data[name] = parsedData;
  }

  /**
   * Get all loaded datasets
   */
  getDatasets() {
    return Object.keys(this.data);
  }

  /**
   * Get dataset info
   */
  getDatasetInfo(name) {
    const dataset = this.data[name];
    if (!dataset) return null;

    return {
      name,
      rows: dataset.rows.length,
      columns: dataset.headers,
      metadata: dataset.metadata
    };
  }

  /**
   * Infer data types for columns
   */
  inferDataTypes(dataset) {
    const types = {};

    dataset.headers.forEach(header => {
      const sample = dataset.rows.slice(0, 100).map(row => row[header]);

      // Check if numeric
      const numericCount = sample.filter(val =>
        val !== null && val !== '' && !isNaN(val)
      ).length;

      // Check if date
      const dateCount = sample.filter(val => {
        if (!val) return false;
        const date = new Date(val);
        return !isNaN(date.getTime());
      }).length;

      if (numericCount / sample.length > 0.8) {
        types[header] = 'numeric';
      } else if (dateCount / sample.length > 0.8) {
        types[header] = 'date';
      } else {
        types[header] = 'string';
      }
    });

    return types;
  }

  /**
   * Calculate basic statistics
   */
  calculateStats(dataset, column) {
    const values = dataset.rows
      .map(row => row[column])
      .filter(val => val !== null && val !== '' && !isNaN(val))
      .map(val => parseFloat(val));

    if (values.length === 0) {
      return null;
    }

    const sorted = values.slice().sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / values.length;

    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];

    // Calculate mode
    const frequency = {};
    values.forEach(val => {
      frequency[val] = (frequency[val] || 0) + 1;
    });
    const mode = Object.keys(frequency).reduce((a, b) =>
      frequency[a] > frequency[b] ? a : b
    );

    // Calculate variance and standard deviation
    const variance = values.reduce((sum, val) =>
      sum + Math.pow(val - mean, 2), 0
    ) / values.length;
    const stdDev = Math.sqrt(variance);

    // Percentiles
    const p25 = sorted[Math.floor(sorted.length * 0.25)];
    const p75 = sorted[Math.floor(sorted.length * 0.75)];

    return {
      count: values.length,
      sum,
      mean,
      median,
      mode: parseFloat(mode),
      min: sorted[0],
      max: sorted[sorted.length - 1],
      stdDev,
      variance,
      p25,
      p75,
      range: sorted[sorted.length - 1] - sorted[0]
    };
  }

  /**
   * Frequency analysis - count occurrences
   */
  frequencyAnalysis(dataset, column, limit = 10) {
    const frequency = {};
    let total = 0;

    dataset.rows.forEach(row => {
      const value = row[column];
      if (value !== null && value !== '') {
        frequency[value] = (frequency[value] || 0) + 1;
        total++;
      }
    });

    // Sort by frequency
    const sorted = Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([value, count]) => ({
        value,
        count,
        percentage: ((count / total) * 100).toFixed(2) + '%'
      }));

    return {
      total,
      uniqueValues: Object.keys(frequency).length,
      topValues: sorted
    };
  }

  /**
   * Group by and aggregate
   */
  groupBy(dataset, groupColumn, aggColumn, aggFunction = 'count') {
    const groups = {};

    dataset.rows.forEach(row => {
      const key = row[groupColumn];
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(row[aggColumn]);
    });

    const results = [];

    Object.entries(groups).forEach(([key, values]) => {
      let result;

      switch (aggFunction) {
        case 'count':
          result = values.length;
          break;
        case 'sum':
          result = values.reduce((a, b) => a + parseFloat(b || 0), 0);
          break;
        case 'avg':
          const nums = values.filter(v => v && !isNaN(v)).map(v => parseFloat(v));
          result = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
          break;
        case 'min':
          result = Math.min(...values.filter(v => v && !isNaN(v)).map(v => parseFloat(v)));
          break;
        case 'max':
          result = Math.max(...values.filter(v => v && !isNaN(v)).map(v => parseFloat(v)));
          break;
        default:
          result = values.length;
      }

      results.push({ [groupColumn]: key, [aggFunction]: result });
    });

    return results.sort((a, b) => b[aggFunction] - a[aggFunction]);
  }

  /**
   * Find outliers using IQR method
   */
  findOutliers(dataset, column) {
    const stats = this.calculateStats(dataset, column);
    if (!stats) return [];

    const iqr = stats.p75 - stats.p25;
    const lowerBound = stats.p25 - 1.5 * iqr;
    const upperBound = stats.p75 + 1.5 * iqr;

    const outliers = dataset.rows
      .map((row, index) => ({
        index,
        value: parseFloat(row[column]),
        row
      }))
      .filter(item =>
        !isNaN(item.value) &&
        (item.value < lowerBound || item.value > upperBound)
      );

    return outliers;
  }

  /**
   * Calculate correlation between two numeric columns
   */
  correlation(dataset, col1, col2) {
    const pairs = dataset.rows
      .map(row => ({
        x: parseFloat(row[col1]),
        y: parseFloat(row[col2])
      }))
      .filter(pair => !isNaN(pair.x) && !isNaN(pair.y));

    if (pairs.length < 2) return null;

    const n = pairs.length;
    const sumX = pairs.reduce((sum, p) => sum + p.x, 0);
    const sumY = pairs.reduce((sum, p) => sum + p.y, 0);
    const sumXY = pairs.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumX2 = pairs.reduce((sum, p) => sum + p.x * p.x, 0);
    const sumY2 = pairs.reduce((sum, p) => sum + p.y * p.y, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt(
      (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
    );

    return denominator === 0 ? 0 : numerator / denominator;
  }

  /**
   * Detect trends in time-series data
   */
  detectTrend(dataset, dateColumn, valueColumn) {
    const data = dataset.rows
      .map(row => ({
        date: new Date(row[dateColumn]),
        value: parseFloat(row[valueColumn])
      }))
      .filter(item => !isNaN(item.date.getTime()) && !isNaN(item.value))
      .sort((a, b) => a.date - b.date);

    if (data.length < 3) return null;

    // Simple linear regression
    const n = data.length;
    const x = data.map((_, i) => i);
    const y = data.map(item => item.value);

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return {
      slope,
      intercept,
      trend: slope > 0.1 ? 'increasing' : slope < -0.1 ? 'decreasing' : 'stable',
      dataPoints: data.length
    };
  }

  /**
   * Funnel analysis - calculate conversion rates between steps
   */
  funnelAnalysis(dataset, stepColumn, userIdColumn) {
    const steps = {};
    const uniqueUsers = new Set();

    dataset.rows.forEach(row => {
      const step = row[stepColumn];
      const userId = row[userIdColumn];

      if (step && userId) {
        uniqueUsers.add(userId);
        if (!steps[step]) {
          steps[step] = new Set();
        }
        steps[step].add(userId);
      }
    });

    const stepNames = Object.keys(steps);
    const funnel = stepNames.map((step, index) => {
      const count = steps[step].size;
      const previousCount = index > 0 ? steps[stepNames[index - 1]].size : uniqueUsers.size;
      const conversionRate = previousCount > 0 ? (count / previousCount) * 100 : 100;
      const dropOff = previousCount - count;
      const dropOffRate = previousCount > 0 ? (dropOff / previousCount) * 100 : 0;

      return {
        step,
        users: count,
        conversionRate: conversionRate.toFixed(2) + '%',
        dropOff,
        dropOffRate: dropOffRate.toFixed(2) + '%'
      };
    });

    return funnel;
  }

  /**
   * Generate context summary for LLM
   */
  generateContextSummary() {
    const datasets = Object.keys(this.data);
    if (datasets.length === 0) {
      return 'No data loaded. Use /load command to load CSV files from the data folder.';
    }

    let summary = 'Loaded datasets:\n\n';

    datasets.forEach(name => {
      const info = this.getDatasetInfo(name);
      summary += `**${name}**:\n`;
      summary += `- Rows: ${info.rows}\n`;
      summary += `- Columns: ${info.columns.join(', ')}\n`;
      summary += `- Types: ${JSON.stringify(this.inferDataTypes(this.data[name]))}\n\n`;
    });

    return summary;
  }

  /**
   * Build analytics context for LLM prompt
   */
  buildAnalyticsContext(userQuery) {
    const summary = this.generateContextSummary();

    const systemPrompt = `You are an AI analytics assistant. You help users analyze CSV data and answer questions about patterns, trends, and insights.

${summary}

When answering questions:
1. Be specific and cite data points
2. Provide percentages and concrete numbers
3. Identify patterns and anomalies
4. Suggest visualizations when appropriate
5. Be concise but thorough
6. Support both English and Russian queries

Available analysis capabilities:
- Frequency analysis (most common values)
- Statistical summaries (mean, median, mode, std dev)
- Trend detection in time-series data
- Funnel analysis and conversion rates
- Correlation analysis
- Outlier detection
- Grouping and aggregation

User query: ${userQuery}`;

    return systemPrompt;
  }
}

module.exports = AnalyticsEngine;
