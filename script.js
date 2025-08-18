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
    
    summaryDiv.innerHTML = `
        <div class="summary-box">
            <h3>${years}年後の資産状況</h3>
            <div class="summary-item">
                <span class="label">総資産:</span>
                <span class="value large">${finalAssetMillion.toLocaleString()} 万円</span>
            </div>
            <div class="summary-item">
                <span class="label">　現金:</span>
                <span class="value">${cashMillion.toLocaleString()} 万円</span>
            </div>
            <div class="summary-item">
                <span class="label">　安全資産:</span>
                <span class="value">${safeMillion.toLocaleString()} 万円</span>
            </div>
            <div class="summary-item">
                <span class="label">　リスク資産:</span>
                <span class="value">${riskMillion.toLocaleString()} 万円</span>
            </div>
            <div class="summary-item">
                <span class="label">投資総額:</span>
                <span class="value">${totalInvestedMillion.toLocaleString()} 万円</span>
            </div>
            <div class="summary-item">
                <span class="label">最終年増加額:</span>
                <span class="value profit">${assetIncreaseMillion.toLocaleString()} 万円</span>
            </div>
        </div>
    `;
}

function displayYearlyTable(data) {
    const tableDiv = document.getElementById('yearlyTable');
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th rowspan="2">年</th>
                    <th rowspan="2">西暦</th>
                    <th rowspan="2">年齢</th>
                    <th colspan="4">資産額 (万円)</th>
                    <th rowspan="2">投資総額<br>(万円)</th>
                    <th rowspan="2">資産増加額<br>(万円)</th>
                </tr>
                <tr>
                    <th>現金</th>
                    <th>安全資産</th>
                    <th>リスク資産</th>
                    <th>総資産</th>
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
                <td>${row.age}歳</td>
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
    
    const years = data.map(d => d.year + '年');
    const totalAssets = data.map(d => Math.round(d.assets.total / 10000));
    const cashAssets = data.map(d => Math.round(d.assets.cash / 10000));
    const safeAssets = data.map(d => Math.round(d.assets.safe / 10000));
    const riskAssets = data.map(d => Math.round(d.assets.risk / 10000));
    const invested = data.map(d => Math.round(d.invested.total / 10000));
    
    assetChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: '総資産',
                data: totalAssets,
                borderColor: 'rgb(52, 152, 219)',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 3,
                fill: false,
                tension: 0.4
            }, {
                label: 'リスク資産',
                data: riskAssets,
                borderColor: 'rgb(231, 76, 60)',
                backgroundColor: 'rgba(231, 76, 60, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: '安全資産',
                data: safeAssets,
                borderColor: 'rgb(39, 174, 96)',
                backgroundColor: 'rgba(39, 174, 96, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: '現金',
                data: cashAssets,
                borderColor: 'rgb(149, 165, 166)',
                backgroundColor: 'rgba(149, 165, 166, 0.1)',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: '投資総額',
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
                        text: '金額 (万円)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString() + '万円';
                        }
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: '年数'
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y.toLocaleString() + '万円';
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
    alert('設定を保存しました！');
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
        alert('設定を読み込みました！');
    } else {
        alert('保存された設定がありません。');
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

window.onload = function() {
    loadSavedSettingsOnStart();
    calculate();
};