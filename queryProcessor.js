/**
 * Query Processor Module
 * Detects query intent and executes appropriate analytics functions
 */

class QueryProcessor {
  constructor(analyticsEngine) {
    this.engine = analyticsEngine;
  }

  /**
   * Detect if query can be answered with analytics functions
   * Returns null if query should go to LLM, or results object if we can answer directly
   */
  processQuery(query) {
    const lowerQuery = query.toLowerCase();
    const datasets = this.engine.getDatasets();

    if (datasets.length === 0) {
      return null; // No data loaded, let LLM handle
    }

    // Try to detect which dataset the query is about
    let targetDataset = null;
    for (const datasetName of datasets) {
      if (lowerQuery.includes(datasetName.toLowerCase().replace('.csv', ''))) {
        targetDataset = datasetName;
        break;
      }
    }

    // If no specific dataset mentioned, use the first one or try to infer
    if (!targetDataset) {
      // For error-related queries, prefer error datasets
      if (lowerQuery.includes('error')) {
        targetDataset = datasets.find(d => d.toLowerCase().includes('error'));
      }
      // For funnel queries, prefer funnel datasets
      else if (lowerQuery.includes('funnel') || lowerQuery.includes('drop') || lowerQuery.includes('conversion')) {
        targetDataset = datasets.find(d => d.toLowerCase().includes('funnel'));
      }
      // Otherwise use first dataset if only one loaded
      else if (datasets.length === 1) {
        targetDataset = datasets[0];
      }
    }

    if (!targetDataset) {
      return null; // Can't determine dataset, let LLM handle
    }

    const dataset = this.engine.data[targetDataset];
    const result = {
      handled: true,
      dataset: targetDataset,
      type: null,
      data: null
    };

    // Frequency analysis patterns
    if (this.isFrequencyQuery(lowerQuery)) {
      const column = this.extractColumn(lowerQuery, dataset);
      if (column) {
        result.type = 'frequency';
        result.data = this.engine.frequencyAnalysis(dataset, column, 10);
        result.column = column;
        return result;
      }
    }

    // Statistical analysis patterns
    if (this.isStatsQuery(lowerQuery)) {
      const column = this.extractNumericColumn(lowerQuery, dataset);
      if (column) {
        result.type = 'statistics';
        result.data = this.engine.calculateStats(dataset, column);
        result.column = column;
        return result;
      }
    }

    // Funnel analysis patterns
    if (this.isFunnelQuery(lowerQuery)) {
      const stepCol = this.findColumnByKeywords(dataset, ['step', 'stage', 'page']);
      const userCol = this.findColumnByKeywords(dataset, ['user_id', 'user', 'customer_id']);

      if (stepCol && userCol) {
        result.type = 'funnel';
        result.data = this.engine.funnelAnalysis(dataset, stepCol, userCol);
        return result;
      }
    }

    // Group by patterns
    if (this.isGroupByQuery(lowerQuery)) {
      const { groupCol, aggCol } = this.extractGroupByColumns(lowerQuery, dataset);
      if (groupCol) {
        result.type = 'groupby';
        result.data = this.engine.groupBy(dataset, groupCol, aggCol || groupCol, 'count');
        result.groupColumn = groupCol;
        return result;
      }
    }

    return null; // Query pattern not recognized, let LLM handle
  }

  /**
   * Detect frequency queries
   */
  isFrequencyQuery(query) {
    const patterns = [
      /most (common|frequent|popular)/i,
      /how (many|often)/i,
      /чаще всего/i, // Russian: "most often"
      /frequency|frequencies/i,
      /distribution of/i,
      /count.*by/i,
      /top \d+/i
    ];
    return patterns.some(pattern => pattern.test(query));
  }

  /**
   * Detect statistical queries
   */
  isStatsQuery(query) {
    const patterns = [
      /average|mean|median|mode/i,
      /standard deviation|std dev/i,
      /statistics|stats/i,
      /min|max|minimum|maximum/i,
      /percentile/i,
      /calculate.*for/i,
      /среднее|статистика/i // Russian: "average", "statistics"
    ];
    return patterns.some(pattern => pattern.test(query));
  }

  /**
   * Detect funnel queries
   */
  isFunnelQuery(query) {
    const patterns = [
      /funnel/i,
      /conversion rate/i,
      /drop[\s-]?off/i,
      /where.*users.*(drop|leave|abandon)/i,
      /теряется/i // Russian: "are lost"
    ];
    return patterns.some(pattern => pattern.test(query));
  }

  /**
   * Detect group by queries
   */
  isGroupByQuery(query) {
    const patterns = [
      /group by/i,
      /by (category|type|status|severity|method)/i,
      /breakdown by/i,
      /распределение по/i // Russian: "distribution by"
    ];
    return patterns.some(pattern => pattern.test(query));
  }

  /**
   * Extract column name from query
   */
  extractColumn(query, dataset) {
    const lowerQuery = query.toLowerCase();

    // Check each column name
    for (const col of dataset.headers) {
      const colLower = col.toLowerCase();
      if (lowerQuery.includes(colLower)) {
        return col;
      }
      // Also check without underscores
      if (lowerQuery.includes(colLower.replace(/_/g, ' '))) {
        return col;
      }
    }

    // Common patterns
    if (lowerQuery.includes('error')) {
      return this.findColumnByKeywords(dataset, ['error_type', 'error', 'type']);
    }
    if (lowerQuery.includes('category')) {
      return this.findColumnByKeywords(dataset, ['category', 'product_category']);
    }
    if (lowerQuery.includes('severity')) {
      return this.findColumnByKeywords(dataset, ['severity', 'priority']);
    }
    if (lowerQuery.includes('payment')) {
      return this.findColumnByKeywords(dataset, ['payment_method', 'payment']);
    }
    if (lowerQuery.includes('device')) {
      return this.findColumnByKeywords(dataset, ['device_type', 'device']);
    }
    if (lowerQuery.includes('status')) {
      return this.findColumnByKeywords(dataset, ['status']);
    }

    return null;
  }

  /**
   * Extract numeric column from query
   */
  extractNumericColumn(query, dataset) {
    const types = this.engine.inferDataTypes(dataset);
    const numericColumns = Object.keys(types).filter(col => types[col] === 'numeric');

    if (numericColumns.length === 0) return null;

    // Try to find column mentioned in query
    const col = this.extractColumn(query, dataset);
    if (col && types[col] === 'numeric') {
      return col;
    }

    // Look for common numeric column keywords
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.includes('price') || lowerQuery.includes('amount')) {
      return this.findColumnByKeywords(dataset, ['price', 'amount', 'total']);
    }
    if (lowerQuery.includes('time') || lowerQuery.includes('duration')) {
      return this.findColumnByKeywords(dataset, ['time', 'duration', 'response_time']);
    }
    if (lowerQuery.includes('count') || lowerQuery.includes('quantity')) {
      return this.findColumnByKeywords(dataset, ['count', 'quantity']);
    }

    // Default to first numeric column
    return numericColumns[0];
  }

  /**
   * Extract columns for group by query
   */
  extractGroupByColumns(query, dataset) {
    const groupCol = this.extractColumn(query, dataset);
    const types = this.engine.inferDataTypes(dataset);
    const numericColumns = Object.keys(types).filter(col => types[col] === 'numeric');

    return {
      groupCol: groupCol,
      aggCol: numericColumns.length > 0 ? numericColumns[0] : groupCol
    };
  }

  /**
   * Find column by keywords
   */
  findColumnByKeywords(dataset, keywords) {
    for (const keyword of keywords) {
      const col = dataset.headers.find(h =>
        h.toLowerCase().includes(keyword.toLowerCase())
      );
      if (col) return col;
    }
    return null;
  }

  /**
   * Format results for display
   */
  formatResults(result) {
    if (!result || !result.handled) {
      return null;
    }

    let formatted = `\n📊 Analysis Results (${result.dataset}):\n\n`;

    switch (result.type) {
      case 'frequency':
        formatted += `Frequency Analysis - Column: ${result.column}\n`;
        formatted += `Total values: ${result.data.total}\n`;
        formatted += `Unique values: ${result.data.uniqueValues}\n\n`;
        formatted += `Top values:\n`;
        result.data.topValues.forEach((item, i) => {
          formatted += `  ${i + 1}. ${item.value}: ${item.count} (${item.percentage})\n`;
        });
        break;

      case 'statistics':
        formatted += `Statistical Analysis - Column: ${result.column}\n`;
        formatted += `  Count: ${result.data.count}\n`;
        formatted += `  Mean: ${result.data.mean.toFixed(2)}\n`;
        formatted += `  Median: ${result.data.median.toFixed(2)}\n`;
        formatted += `  Mode: ${result.data.mode.toFixed(2)}\n`;
        formatted += `  Std Dev: ${result.data.stdDev.toFixed(2)}\n`;
        formatted += `  Min: ${result.data.min.toFixed(2)}\n`;
        formatted += `  Max: ${result.data.max.toFixed(2)}\n`;
        formatted += `  25th percentile: ${result.data.p25.toFixed(2)}\n`;
        formatted += `  75th percentile: ${result.data.p75.toFixed(2)}\n`;
        break;

      case 'funnel':
        formatted += `Funnel Analysis:\n\n`;
        result.data.forEach((step, i) => {
          formatted += `${i + 1}. ${step.step}\n`;
          formatted += `   Users: ${step.users}\n`;
          formatted += `   Conversion Rate: ${step.conversionRate}\n`;
          formatted += `   Drop-off: ${step.dropOff} users (${step.dropOffRate})\n\n`;
        });
        break;

      case 'groupby':
        formatted += `Group By Analysis - ${result.groupColumn}:\n\n`;
        result.data.slice(0, 10).forEach((item, i) => {
          formatted += `  ${i + 1}. ${item[result.groupColumn]}: ${item.count}\n`;
        });
        break;

      default:
        formatted += 'Analysis completed\n';
    }

    return formatted;
  }
}

module.exports = QueryProcessor;
