function calculate() {
    const startYear = parseInt(document.getElementById('startYear').value);
    const currentAge = parseInt(document.getElementById('currentAge').value);
    const years = parseInt(document.getElementById('years').value);
    const retirementAge = parseInt(document.getElementById('retirementAge').value);
    const minCashRatio = parseFloat(document.getElementById('minCashRatio').value) / 100;
    const withdrawalStartAge = parseInt(document.getElementById('withdrawalStartAge').value);
    const monthlyWithdrawal = parseFloat(document.getElementById('monthlyWithdrawal').value) * 10000;
    const pensionStartAge = parseInt(document.getElementById('pensionStartAge').value);
    const monthlyPension = parseFloat(document.getElementById('monthlyPension').value) * 10000;
    
    // 退職金設定を取得
    const retirementBonusAge = parseInt(document.getElementById('retirementBonusAge').value);
    const retirementBonus = parseFloat(document.getElementById('retirementBonus').value) * 10000;
    const retirementBonusRiskRatio = parseFloat(document.getElementById('retirementBonusRiskRatio').value) / 100;
    const earlyRetirementAge = parseInt(document.getElementById('earlyRetirementAge').value);
    const earlyRetirementBonus = parseFloat(document.getElementById('earlyRetirementBonus').value) * 10000;
    const earlyRetirementRiskRatio = parseFloat(document.getElementById('earlyRetirementRiskRatio').value) / 100;
    
    // ポートフォリオ設定を取得
    const portfolio = {
        cash: {
            initial: parseFloat(document.getElementById('cashInitial').value) * 10000,
            monthly: parseFloat(document.getElementById('cashMonthly').value) * 10000,
            return: 0 // 現金は0%固定
        },
        safe: {
            initial: parseFloat(document.getElementById('safeInitial').value) * 10000,
            monthly: parseFloat(document.getElementById('safeMonthly').value) * 10000,
            return: parseFloat(document.getElementById('safeReturn').value) / 100
        },
        risk: {
            initial: parseFloat(document.getElementById('riskInitial').value) * 10000,
            monthly: parseFloat(document.getElementById('riskMonthly').value) * 10000,
            return: parseFloat(document.getElementById('riskReturn').value) / 100
        }
    };
    
    let yearlyData = [];
    
    for (let year = 0; year <= years; year++) {
        const currentYear = startYear + year;
        const age = currentAge + year;
        
        let assets = {
            cash: portfolio.cash.initial,
            safe: portfolio.safe.initial,
            risk: portfolio.risk.initial
        };
        
        let totalInvested = {
            cash: portfolio.cash.initial,
            safe: portfolio.safe.initial,
            risk: portfolio.risk.initial
        };
        
        if (year > 0) {
            // 各資産の年間成長を計算
            for (let y = 1; y <= year; y++) {
                // 年始にリバランス実行（前年末時点での比率チェック）
                if (y > 1) { // 2年目以降はリバランス
                    const totalAssetBeforeGrowth = assets.cash + assets.safe + assets.risk;
                    const currentCashRatio = assets.cash / totalAssetBeforeGrowth;
                    
                    if (currentCashRatio < minCashRatio && assets.risk > 0) {
                        // 必要な現金額を計算
                        const targetCashAmount = totalAssetBeforeGrowth * minCashRatio;
                        const needCashAmount = targetCashAmount - assets.cash;
                        
                        // リスク資産から現金に移す（リスク資産の範囲内で）
                        const transferAmount = Math.min(needCashAmount, assets.risk);
                        assets.cash += transferAmount;
                        assets.risk -= transferAmount;
                    }
                }
            
                // 年間を通じて月次積立と月次運用益を適用
                for (let month = 1; month <= 12; month++) {
                    const monthlyReturn = {
                        cash: portfolio.cash.return / 12,
                        safe: portfolio.safe.return / 12,
                        risk: portfolio.risk.return / 12
                    };
                    
                    // 運用益は常に適用
                    assets.cash = assets.cash * (1 + monthlyReturn.cash);
                    assets.safe = assets.safe * (1 + monthlyReturn.safe);
                    assets.risk = assets.risk * (1 + monthlyReturn.risk);
                    
                    // 積立は積立停止年齢まで
                    const currentAgeThisYear = currentAge + y - 1;
                    if (currentAgeThisYear < retirementAge) {
                        assets.cash += portfolio.cash.monthly;
                        assets.safe += portfolio.safe.monthly;
                        assets.risk += portfolio.risk.monthly;
                        
                        totalInvested.cash += portfolio.cash.monthly;
                        totalInvested.safe += portfolio.safe.monthly;
                        totalInvested.risk += portfolio.risk.monthly;
                    }
                    
                    // 取り崩しは取り崩し開始年齢から
                    if (currentAgeThisYear >= withdrawalStartAge) {
                        // 年金受給開始後は取り崩し額から年金額を差し引く
                        let actualWithdrawal = monthlyWithdrawal;
                        if (currentAgeThisYear >= pensionStartAge) {
                            actualWithdrawal = Math.max(0, monthlyWithdrawal - monthlyPension);
                        }
                        assets.cash -= actualWithdrawal;
                        // 現金がマイナスになった場合の処理は後で追加可能
                    }
                    
                    // 年始に退職金受け取り（その年の最初の月のみ）
                    if (month === 1) {
                        const currentAgeThisYear = currentAge + y;
                        
                        // 通常退職金
                        if (currentAgeThisYear === retirementBonusAge) {
                            const riskAmount = retirementBonus * retirementBonusRiskRatio;
                            const cashAmount = retirementBonus * (1 - retirementBonusRiskRatio);
                            assets.risk += riskAmount;
                            assets.cash += cashAmount;
                        }
                        
                        // 早期退職金
                        if (currentAgeThisYear === earlyRetirementAge) {
                            const riskAmount = earlyRetirementBonus * earlyRetirementRiskRatio;
                            const cashAmount = earlyRetirementBonus * (1 - earlyRetirementRiskRatio);
                            assets.risk += riskAmount;
                            assets.cash += cashAmount;
                        }
                    }
                }
            }
        }
        
        const finalTotalAsset = assets.cash + assets.safe + assets.risk;
        const totalInvestedSum = totalInvested.cash + totalInvested.safe + totalInvested.risk;
        
        // 前年からの資産増加額を計算
        const assetIncrease = year === 0 ? 0 : Math.round(finalTotalAsset - (yearlyData[year - 1] ? yearlyData[year - 1].assets.total : 0));
        
        yearlyData.push({
            year: year,
            currentYear: currentYear,
            age: age,
            assets: {
                cash: Math.round(assets.cash),
                safe: Math.round(assets.safe),
                risk: Math.round(assets.risk),
                total: Math.round(finalTotalAsset)
            },
            invested: {
                cash: Math.round(totalInvested.cash),
                safe: Math.round(totalInvested.safe),
                risk: Math.round(totalInvested.risk),
                total: Math.round(totalInvestedSum)
            },
            assetIncrease: assetIncrease
        });
    }
    
    // 結果データを保存して言語切り替え時に再利用
    window.lastYearlyData = yearlyData;
    window.lastYears = years;
    
    displaySummary(yearlyData[yearlyData.length - 1], years);
    displayCharts(yearlyData);
    displayYearlyTable(yearlyData);
}

function displaySummary(finalData, years) {
    const summaryDiv = document.getElementById('summary');
    const finalAssetMillion = Math.round(finalData.assets.total / 10000);
    const totalInvestedMillion = Math.round(finalData.invested.total / 10000);
    const assetIncreaseMillion = Math.round(finalData.assetIncrease / 10000);
    
    const cashMillion = Math.round(finalData.assets.cash / 10000);
    const safeMillion = Math.round(finalData.assets.safe / 10000);
    const riskMillion = Math.round(finalData.assets.risk / 10000);
    
    const texts = currentLanguage === 'ja' ? {
        title: `${years}年後の資産状況`,
        totalAssets: '総資産:',
        cash: '　現金:',
        safeAssets: '　安全資産:',
        riskAssets: '　リスク資産:',
        totalInvested: '投資総額:',
        finalIncrease: '最終年増加額:',
        currency: ' 万円'
    } : {
        title: `Asset Status After ${years} Years`,
        totalAssets: 'Total Assets:',
        cash: '　Cash:',
        safeAssets: '　Safe Assets:',
        riskAssets: '　Risk Assets:',
        totalInvested: 'Total Invested:',
        finalIncrease: 'Final Year Increase:',
        currency: ' $1k'
    };
    
    summaryDiv.innerHTML = `
        <div class="summary-box">
            <h3>${texts.title}</h3>
            <div class="summary-item">
                <span class="label">${texts.totalAssets}</span>
                <span class="value large">${finalAssetMillion.toLocaleString()}${texts.currency}</span>
            </div>
            <div class="summary-item">
                <span class="label">${texts.cash}</span>
                <span class="value">${cashMillion.toLocaleString()}${texts.currency}</span>
            </div>
            <div class="summary-item">
                <span class="label">${texts.safeAssets}</span>
                <span class="value">${safeMillion.toLocaleString()}${texts.currency}</span>
            </div>
            <div class="summary-item">
                <span class="label">${texts.riskAssets}</span>
                <span class="value">${riskMillion.toLocaleString()}${texts.currency}</span>
            </div>
            <div class="summary-item">
                <span class="label">${texts.totalInvested}</span>
                <span class="value">${totalInvestedMillion.toLocaleString()}${texts.currency}</span>
            </div>
            <div class="summary-item">
                <span class="label">${texts.finalIncrease}</span>
                <span class="value profit">${assetIncreaseMillion.toLocaleString()}${texts.currency}</span>
            </div>
        </div>
    `;
}

function displayYearlyTable(data) {
    const tableDiv = document.getElementById('yearlyTable');
    
    const texts = currentLanguage === 'ja' ? {
        year: '年',
        calendar: '西暦',
        age: '年齢',
        assets: '資産額 (万円)',
        cash: '現金',
        safeAssets: '安全資産',
        riskAssets: 'リスク資産',
        totalAssets: '総資産',
        totalInvested: '投資総額<br>(万円)',
        assetIncrease: '資産増加額<br>(万円)',
        ageSuffix: '歳'
    } : {
        year: 'Year',
        calendar: 'Calendar',
        age: 'Age',
        assets: 'Assets ($1k)',
        cash: 'Cash',
        safeAssets: 'Safe Assets',
        riskAssets: 'Risk Assets',
        totalAssets: 'Total Assets',
        totalInvested: 'Total Invested<br>($1k)',
        assetIncrease: 'Asset Increase<br>($1k)',
        ageSuffix: ''
    };
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th rowspan="2">${texts.year}</th>
                    <th rowspan="2">${texts.calendar}</th>
                    <th rowspan="2">${texts.age}</th>
                    <th colspan="4">${texts.assets}</th>
                    <th rowspan="2">${texts.totalInvested}</th>
                    <th rowspan="2">${texts.assetIncrease}</th>
                </tr>
                <tr>
                    <th>${texts.cash}</th>
                    <th>${texts.safeAssets}</th>
                    <th>${texts.riskAssets}</th>
                    <th>${texts.totalAssets}</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    data.forEach(row => {
        const cashMillion = Math.round(row.assets.cash / 10000);
        const safeMillion = Math.round(row.assets.safe / 10000);
        const riskMillion = Math.round(row.assets.risk / 10000);
        const totalAssetMillion = Math.round(row.assets.total / 10000);
        const investedMillion = Math.round(row.invested.total / 10000);
        const assetIncreaseMillion = Math.round(row.assetIncrease / 10000);
        
        tableHTML += `
            <tr>
                <td>${row.year}</td>
                <td>${row.currentYear}</td>
                <td>${row.age}${texts.ageSuffix}</td>
                <td>${cashMillion.toLocaleString()}</td>
                <td>${safeMillion.toLocaleString()}</td>
                <td>${riskMillion.toLocaleString()}</td>
                <td><strong>${totalAssetMillion.toLocaleString()}</strong></td>
                <td>${investedMillion.toLocaleString()}</td>
                <td class="${row.assetIncrease >= 0 ? 'profit' : 'loss'}">${assetIncreaseMillion.toLocaleString()}</td>
            </tr>
        `;
    });
    
    tableHTML += `
            </tbody>
        </table>
    `;
    
    tableDiv.innerHTML = tableHTML;
}

let assetChart = null;

function displayCharts(data) {
    displayAssetChart(data);
}

function displayAssetChart(data) {
    const ctx = document.getElementById('assetChart').getContext('2d');
    
    if (assetChart) {
        assetChart.destroy();
    }
    
    const texts = currentLanguage === 'ja' ? {
        years: data.map(d => d.year + '年'),
        totalAssets: '総資産',
        riskAssets: 'リスク資産',
        safeAssets: '安全資産',
        cash: '現金',
        totalInvested: '投資総額',
        amount: '金額 (万円)',
        yearLabel: '年数',
        currency: '万円'
    } : {
        years: data.map(d => `Year ${d.year}`),
        totalAssets: 'Total Assets',
        riskAssets: 'Risk Assets',
        safeAssets: 'Safe Assets',
        cash: 'Cash',
        totalInvested: 'Total Invested',
        amount: 'Amount ($1k)',
        yearLabel: 'Years', 
        currency: '$1k'
    };
    
    const totalAssets = data.map(d => Math.round(d.assets.total / 10000));
    const cashAssets = data.map(d => Math.round(d.assets.cash / 10000));
    const safeAssets = data.map(d => Math.round(d.assets.safe / 10000));
    const riskAssets = data.map(d => Math.round(d.assets.risk / 10000));
    const invested = data.map(d => Math.round(d.invested.total / 10000));
    
    assetChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: texts.years,
            datasets: [{
                label: texts.totalAssets,
                data: totalAssets,
                borderColor: 'rgb(52, 152, 219)',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 3,
                fill: false,
                tension: 0.4
            }, {
                label: texts.riskAssets,
                data: riskAssets,
                borderColor: 'rgb(231, 76, 60)',
                backgroundColor: 'rgba(231, 76, 60, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: texts.safeAssets,
                data: safeAssets,
                borderColor: 'rgb(39, 174, 96)',
                backgroundColor: 'rgba(39, 174, 96, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: texts.cash,
                data: cashAssets,
                borderColor: 'rgb(149, 165, 166)',
                backgroundColor: 'rgba(149, 165, 166, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: texts.totalInvested,
                data: invested,
                borderColor: 'rgb(155, 89, 182)',
                backgroundColor: 'rgba(155, 89, 182, 0.1)',
                borderWidth: 1,
                fill: false,
                tension: 0.4,
                borderDash: [5, 5]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: texts.amount
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString() + texts.currency;
                        }
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: texts.yearLabel
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y.toLocaleString() + texts.currency;
                        }
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}


function saveSettings() {
    const settings = {
        startYear: document.getElementById('startYear').value,
        currentAge: document.getElementById('currentAge').value,
        years: document.getElementById('years').value,
        retirementAge: document.getElementById('retirementAge').value,
        minCashRatio: document.getElementById('minCashRatio').value,
        withdrawalStartAge: document.getElementById('withdrawalStartAge').value,
        monthlyWithdrawal: document.getElementById('monthlyWithdrawal').value,
        pensionStartAge: document.getElementById('pensionStartAge').value,
        monthlyPension: document.getElementById('monthlyPension').value,
        retirementBonusAge: document.getElementById('retirementBonusAge').value,
        retirementBonus: document.getElementById('retirementBonus').value,
        retirementBonusRiskRatio: document.getElementById('retirementBonusRiskRatio').value,
        earlyRetirementAge: document.getElementById('earlyRetirementAge').value,
        earlyRetirementBonus: document.getElementById('earlyRetirementBonus').value,
        earlyRetirementRiskRatio: document.getElementById('earlyRetirementRiskRatio').value,
        cashInitial: document.getElementById('cashInitial').value,
        cashMonthly: document.getElementById('cashMonthly').value,
        safeInitial: document.getElementById('safeInitial').value,
        safeMonthly: document.getElementById('safeMonthly').value,
        safeReturn: document.getElementById('safeReturn').value,
        riskInitial: document.getElementById('riskInitial').value,
        riskMonthly: document.getElementById('riskMonthly').value,
        riskReturn: document.getElementById('riskReturn').value
    };
    
    localStorage.setItem('assetSimulatorSettings', JSON.stringify(settings));
    const message = currentLanguage === 'ja' ? '設定を保存しました！' : 'Settings saved successfully!';
    alert(message);
}

function loadSettings() {
    const savedSettings = localStorage.getItem('assetSimulatorSettings');
    
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        
        // 新しい設定項目
        if (settings.startYear) document.getElementById('startYear').value = settings.startYear;
        if (settings.currentAge) document.getElementById('currentAge').value = settings.currentAge;
        if (settings.years) document.getElementById('years').value = settings.years;
        if (settings.retirementAge) document.getElementById('retirementAge').value = settings.retirementAge;
        if (settings.minCashRatio) document.getElementById('minCashRatio').value = settings.minCashRatio;
        if (settings.withdrawalStartAge) document.getElementById('withdrawalStartAge').value = settings.withdrawalStartAge;
        if (settings.monthlyWithdrawal) document.getElementById('monthlyWithdrawal').value = settings.monthlyWithdrawal;
        if (settings.pensionStartAge) document.getElementById('pensionStartAge').value = settings.pensionStartAge;
        if (settings.monthlyPension) document.getElementById('monthlyPension').value = settings.monthlyPension;
        if (settings.retirementBonusAge) document.getElementById('retirementBonusAge').value = settings.retirementBonusAge;
        if (settings.retirementBonus) document.getElementById('retirementBonus').value = settings.retirementBonus;
        if (settings.retirementBonusRiskRatio) document.getElementById('retirementBonusRiskRatio').value = settings.retirementBonusRiskRatio;
        if (settings.earlyRetirementAge) document.getElementById('earlyRetirementAge').value = settings.earlyRetirementAge;
        if (settings.earlyRetirementBonus) document.getElementById('earlyRetirementBonus').value = settings.earlyRetirementBonus;
        if (settings.earlyRetirementRiskRatio) document.getElementById('earlyRetirementRiskRatio').value = settings.earlyRetirementRiskRatio;
        if (settings.cashInitial) document.getElementById('cashInitial').value = settings.cashInitial;
        if (settings.cashMonthly) document.getElementById('cashMonthly').value = settings.cashMonthly;
        if (settings.safeInitial) document.getElementById('safeInitial').value = settings.safeInitial;
        if (settings.safeMonthly) document.getElementById('safeMonthly').value = settings.safeMonthly;
        if (settings.safeReturn) document.getElementById('safeReturn').value = settings.safeReturn;
        if (settings.riskInitial) document.getElementById('riskInitial').value = settings.riskInitial;
        if (settings.riskMonthly) document.getElementById('riskMonthly').value = settings.riskMonthly;
        if (settings.riskReturn) document.getElementById('riskReturn').value = settings.riskReturn;
        
        calculate();
        const successMessage = currentLanguage === 'ja' ? '設定を読み込みました！' : 'Settings loaded successfully!';
        alert(successMessage);
    } else {
        const errorMessage = currentLanguage === 'ja' ? '保存された設定がありません。' : 'No saved settings found.';
        alert(errorMessage);
    }
}


function loadSavedSettingsOnStart() {
    const savedSettings = localStorage.getItem('assetSimulatorSettings');
    
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        
        // 新しい設定項目
        if (settings.startYear) document.getElementById('startYear').value = settings.startYear;
        if (settings.currentAge) document.getElementById('currentAge').value = settings.currentAge;
        if (settings.years) document.getElementById('years').value = settings.years;
        if (settings.retirementAge) document.getElementById('retirementAge').value = settings.retirementAge;
        if (settings.minCashRatio) document.getElementById('minCashRatio').value = settings.minCashRatio;
        if (settings.withdrawalStartAge) document.getElementById('withdrawalStartAge').value = settings.withdrawalStartAge;
        if (settings.monthlyWithdrawal) document.getElementById('monthlyWithdrawal').value = settings.monthlyWithdrawal;
        if (settings.pensionStartAge) document.getElementById('pensionStartAge').value = settings.pensionStartAge;
        if (settings.monthlyPension) document.getElementById('monthlyPension').value = settings.monthlyPension;
        if (settings.retirementBonusAge) document.getElementById('retirementBonusAge').value = settings.retirementBonusAge;
        if (settings.retirementBonus) document.getElementById('retirementBonus').value = settings.retirementBonus;
        if (settings.retirementBonusRiskRatio) document.getElementById('retirementBonusRiskRatio').value = settings.retirementBonusRiskRatio;
        if (settings.earlyRetirementAge) document.getElementById('earlyRetirementAge').value = settings.earlyRetirementAge;
        if (settings.earlyRetirementBonus) document.getElementById('earlyRetirementBonus').value = settings.earlyRetirementBonus;
        if (settings.earlyRetirementRiskRatio) document.getElementById('earlyRetirementRiskRatio').value = settings.earlyRetirementRiskRatio;
        if (settings.cashInitial) document.getElementById('cashInitial').value = settings.cashInitial;
        if (settings.cashMonthly) document.getElementById('cashMonthly').value = settings.cashMonthly;
        if (settings.safeInitial) document.getElementById('safeInitial').value = settings.safeInitial;
        if (settings.safeMonthly) document.getElementById('safeMonthly').value = settings.safeMonthly;
        if (settings.safeReturn) document.getElementById('safeReturn').value = settings.safeReturn;
        if (settings.riskInitial) document.getElementById('riskInitial').value = settings.riskInitial;
        if (settings.riskMonthly) document.getElementById('riskMonthly').value = settings.riskMonthly;
        if (settings.riskReturn) document.getElementById('riskReturn').value = settings.riskReturn;
    }
}

// 言語切り替え機能
let currentLanguage = 'en';

function switchLanguage(lang) {
    currentLanguage = lang;
    
    // ボタンのアクティブ状態を更新
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`lang${lang.charAt(0).toUpperCase() + lang.slice(1)}`).classList.add('active');
    
    // data-ja、data-enの要素を更新
    document.querySelectorAll('[data-ja]').forEach(element => {
        if (element.hasAttribute(`data-${lang}`)) {
            element.textContent = element.getAttribute(`data-${lang}`);
        }
    });
    
    // リスト要素の表示切り替え
    document.querySelectorAll('[data-ja]').forEach(element => {
        if (element.tagName === 'UL') {
            element.style.display = lang === 'ja' ? 'block' : 'none';
        }
    });
    
    document.querySelectorAll('[data-en]').forEach(element => {
        if (element.tagName === 'UL') {
            element.style.display = lang === 'en' ? 'block' : 'none';
        }
    });
    
    // 計算結果の再表示（言語が変わった場合）
    if (window.lastYearlyData) {
        displaySummary(window.lastYearlyData[window.lastYearlyData.length - 1], window.lastYears);
        displayYearlyTable(window.lastYearlyData);
        displayCharts(window.lastYearlyData);
    }
    
    // 言語設定を保存
    localStorage.setItem('assetSimulatorLanguage', lang);
}

window.onload = function() {
    // 保存された言語設定を復元
    const savedLanguage = localStorage.getItem('assetSimulatorLanguage') || 'en';
    switchLanguage(savedLanguage);
    
    loadSavedSettingsOnStart();
    calculate();
};