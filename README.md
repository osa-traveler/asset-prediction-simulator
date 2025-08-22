# Asset Prediction Simulator / 資産予測シミュレータ

A comprehensive financial planning tool that simulates long-term asset growth with multilingual support (English/Japanese) and multi-currency display (USD/JPY).

包括的な金融計画ツールで、長期的な資産成長をシミュレートし、多言語対応（英語/日本語）と多通貨表示（USD/JPY）を提供します。

## ✨ Features / 機能

### 🌐 Multilingual Support
- **English**: USD with $1k units (e.g., "500" = $500,000)
- **Japanese**: JPY with 万円 units (e.g., "500" = 500万円)
- Real-time language switching
- Persistent language preference

### 💰 Comprehensive Financial Planning
- **Portfolio Management**: Cash, Safe Assets (Bonds), Risk Assets (Stocks)
- **Lifecycle Modeling**: Accumulation → Withdrawal → Pension phases
- **Retirement Bonuses**: Regular and early retirement scenarios
- **Automatic Rebalancing**: Maintains minimum cash ratio
- **Tax & Inflation Considerations**: Built-in guidance for realistic planning

### 📊 Advanced Visualization
- **Interactive Charts**: Asset growth visualization with Chart.js
- **Detailed Tables**: Year-by-year breakdown with asset allocation
- **Summary Dashboard**: Key metrics and final projections
- **Real-time Updates**: Instant calculation with parameter changes

### 💾 Data Management
- **Save/Load Settings**: LocalStorage-based preference persistence
- **Export Ready**: Easy data extraction for further analysis

## 🚀 Quick Start

### Online Access
Simply open `index.html` in any modern web browser - no installation required!

### Local Development
```bash
git clone [your-repo-url]
cd asset_simulator
# Open index.html in your browser
```

## 📱 Usage Guide

### Basic Settings / 基本設定
- **Start Year**: Beginning year for simulation
- **Current Age**: Your current age
- **Investment Period**: Total simulation period in years
- **Investment Stop Age**: Age when you stop contributing
- **Minimum Cash Ratio**: Automatic rebalancing threshold

### Portfolio Settings / ポートフォリオ設定
- **Cash**: 0% return, high liquidity
- **Safe Assets**: Low-risk investments (bonds, CDs)
- **Risk Assets**: Growth investments (stocks, index funds)

### Withdrawal & Pension / 取り崩し・年金
- **Withdrawal Phase**: Post-retirement asset drawdown
- **Pension Integration**: Social security/pension adjustments
- **Retirement Bonuses**: Lump sum payments at specific ages

## 💡 Pro Tips

### For US Users
- Use realistic returns: 3-4% (bonds), 7-8% (stocks)
- Consider 3% inflation adjustment
- Account for 15-20% capital gains tax
- Popular allocation: 60% stocks, 30% bonds, 10% cash

### For Japanese Users
- 安全資産: 1-2% (国債・社債)
- リスク資産: 5-7% (株式・投信)
- インフレ: 年2%程度を想定
- 譲渡税: 約20%を考慮

## 🛠 Technical Details

### Architecture
- **Frontend**: Pure HTML/CSS/JavaScript
- **Charts**: Chart.js for visualization
- **Storage**: LocalStorage for settings persistence
- **Responsive**: Mobile-friendly design

### Calculation Engine
- **Monthly Compounding**: High precision calculations
- **Automatic Rebalancing**: Executed before growth calculations
- **Multi-phase Modeling**: Handles complex lifecycle transitions
- **Currency Abstraction**: Internal calculations work for both currencies

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- No server-side dependencies
- Offline capable

## 📄 License

MIT License - feel free to use, modify, and distribute!

## 🤝 Contributing

Contributions welcome! Areas for enhancement:
- Additional asset classes
- Monte Carlo simulations
- Tax optimization features
- More currency support
- Mobile app version

## 📞 Support

For issues, suggestions, or contributions, please open an issue in this repository.

---

**Built with ❤️ for better financial planning**

*English and Japanese financial planning made simple and accessible.*