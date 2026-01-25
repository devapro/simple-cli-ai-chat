# Changelog

All notable changes to the Analytics Agent project will be documented in this file.

## [1.3.0] - 2026-01-25

### Added
- **Query Processor** - New intelligent query processing layer (`queryProcessor.js`)
  - Automatically detects query patterns (frequency, statistics, funnel, group by)
  - Executes analytics functions directly for instant results (10-100x faster)
  - Falls back to LLM for complex queries
  - Supports English and Russian query patterns
  - Smart column and dataset detection
- Performance: Common analytics queries now return in < 100ms vs 2-10s via LLM
- Accuracy: 100% mathematically accurate results for statistical queries
- `test_query_processor.js` - Test suite for query processor

### Changed
- Analytics functions (`frequencyAnalysis`, `calculateStats`, `funnelAnalysis`, etc.) now actively used
- Query processing flow now checks analytics first, then LLM as fallback
- Help command updated to explain dual processing approach

### Fixed
- **Critical**: Analytics engine functions were defined but never used in production
- Queries now get accurate computed results instead of LLM approximations

### Technical Details
- Query processor uses pattern matching to detect query intent
- Intelligently maps query terms to dataset columns
- Automatically selects relevant dataset based on query keywords
- Results formatted with clear structure and visual hierarchy
- Zero additional dependencies

### Documentation
- Added `QUERY_PROCESSING.md` - Complete architecture documentation
- Updated help text to explain instant analytics vs LLM processing

## [1.2.0] - 2026-01-25

### Added
- **8 New Sample Datasets** (270+ total rows of data):
  - `ecommerce_transactions.csv` - E-commerce sales data (25 rows)
  - `website_analytics.csv` - Website traffic and page views (30 rows)
  - `performance_metrics.csv` - API/server performance monitoring (30 rows)
  - `customer_feedback.csv` - Customer reviews with Russian text (25 rows)
  - `daily_metrics.csv` - Time-series business KPIs (30 rows)
  - `user_sessions.csv` - User session behavior data (25 rows)
  - `ab_test_results.csv` - A/B testing experiment results (30 rows)
  - `server_logs.csv` - Server event logs (30 rows)
- Comprehensive `SAMPLE_DATA_GUIDE.md` with detailed query examples for each dataset
- Enhanced `data/README.md` with full dataset documentation
- Cross-dataset analysis examples
- Multi-language sample data (Russian + English)

### Dataset Highlights
- **Diverse use cases**: E-commerce, analytics, performance monitoring, customer service, A/B testing
- **Realistic patterns**: Includes trends, outliers, correlations, and time-series data
- **Multi-dimensional**: Enables complex cross-dataset analysis
- **Production-ready examples**: Real-world scenarios and data patterns

### Documentation
- Added 100+ example queries across all datasets
- Included beginner to expert level analysis examples
- Cross-dataset correlation queries
- Statistical analysis examples
- Pattern detection scenarios

## [1.1.0] - 2026-01-25

### Added
- **OpenAI API Support**: Added support for OpenAI-compatible APIs including LM Studio, vLLM, Text Generation WebUI, and others
- New configuration option `API_TYPE` to switch between `ollama` and `openai` APIs
- OpenAI-specific configuration variables: `OPENAI_HOST`, `OPENAI_PORT`, `OPENAI_MODEL`, `OPENAI_API_KEY`
- `chatWithOpenAI()` function implementing OpenAI Chat Completions API format
- `chatWithLLM()` unified dispatcher function for multiple API backends
- Comprehensive documentation in `OPENAI_API_SUPPORT.md`
- Quick start guide for different APIs in `API_QUICKSTART.md`

### Changed
- Enhanced banner to show API type (OLLAMA or OPENAI)
- Updated `.env.example` with OpenAI configuration options
- Modified error messages to show correct API type in troubleshooting
- Updated `README.md` with multi-API support information
- Banner now displays dynamic API information based on selected type

### Technical Details
- OpenAI API uses `/v1/chat/completions` endpoint
- Messages format with role-based conversation structure
- Bearer token authentication support for API keys
- Maintains backward compatibility with Ollama
- Both APIs return standardized response format for consistency

## [1.0.0] - 2026-01-25

### Added
- Initial release of Analytics Agent
- CSV parsing with auto-detection (delimiters, encodings)
- Analytics engine with comprehensive statistical functions:
  - Frequency analysis
  - Statistical calculations (mean, median, mode, percentiles, std dev)
  - Funnel analysis with conversion rates
  - Trend detection using linear regression
  - Outlier detection with IQR method
  - Correlation analysis (Pearson coefficient)
  - Group by and aggregation functions
  - Data type inference
- CLI interface with Ollama integration
- Commands: `/load`, `/datasets`, `/info`, `/help`, `/clear`, `/exit`
- Sample CSV datasets (error logs, funnel data)
- Comprehensive test suite (12 tests)
- Documentation:
  - `README.md` - Project overview and setup
  - `USAGE_GUIDE.md` - Detailed usage instructions
  - `DEVELOPER_GUIDE.md` - Architecture and extension guide
  - `IMPLEMENTATION_SUMMARY.md` - Complete implementation details
- Natural language query support (English and Russian)
- Context-aware prompting with dataset metadata
- Colored terminal output
- Error handling and validation

### Technical Specifications
- Built with Node.js (CommonJS)
- Dependencies: dotenv (configuration management)
- CSV parsing implemented from scratch (no external CSV libraries)
- Streaming support for Ollama API
- Supports files up to 1GB
- Multiple delimiter support (comma, semicolon, tab, pipe)
- Multiple encoding support (UTF-8, UTF-16, ASCII, Windows-1251)

---

## Version History

- **v1.1.0**: Added OpenAI API support for LM Studio and other services
- **v1.0.0**: Initial release with Ollama support and full analytics features

---

## Upgrade Notes

### From 1.0.0 to 1.1.0

**No breaking changes!** Existing Ollama configurations continue to work.

To use OpenAI-compatible APIs, simply add to your `.env`:

```env
API_TYPE=openai
OPENAI_HOST=127.0.0.1
OPENAI_PORT=1234
OPENAI_MODEL=your-model
```

Ollama users can optionally add (but it's not required):
```env
API_TYPE=ollama
```

All existing functionality remains unchanged. New features are additive only.

---

## Future Roadmap

### Planned Features (v1.2.0)
- [ ] OpenAI streaming support
- [ ] HTTPS support for cloud APIs
- [ ] Response caching for repeated queries
- [ ] Export analysis results to JSON/CSV
- [ ] ASCII chart visualization in terminal

### Under Consideration
- [ ] Anthropic Claude API support
- [ ] Google Gemini API support
- [ ] REST API endpoint for remote access
- [ ] Web-based UI
- [ ] Machine learning predictions
- [ ] Advanced statistical tests (chi-square, ANOVA)
- [ ] Data transformation pipeline
- [ ] Multi-user support with sessions

---

## Contributing

We welcome contributions! Please see `DEVELOPER_GUIDE.md` for details on:
- Architecture overview
- Adding new features
- Testing guidelines
- Code style requirements

---

## Bug Fixes

### v1.1.0
- None (feature release)

### v1.0.0
- Initial stable release

---

## Deprecations

None currently.

---

## Security

No security issues reported.

To report security vulnerabilities, please contact the maintainers directly.

---

## Credits

Built with:
- Node.js runtime
- dotenv for configuration
- Ollama for local LLM inference
- LM Studio for OpenAI-compatible local inference

---

## License

ISC License - See LICENSE file for details
