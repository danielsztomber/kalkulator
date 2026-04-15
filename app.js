document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // DOM Elements
    const initialCapitalInput = document.getElementById('initial-capital');
    const interestRateInput = document.getElementById('interest-rate');
    const variableRateCheckbox = document.getElementById('variable-rate');
    const volatilityInput = document.getElementById('volatility');
    const volatilityGroup = document.getElementById('volatility-group');
    const yearsInput = document.getElementById('years');
    const frequencySelect = document.getElementById('frequency');
    const finalValueDisplay = document.getElementById('final-value');
    const totalProfitDisplay = document.getElementById('total-profit');
    const ctx = document.getElementById('growthChart').getContext('2d');

    let growthChart;
    let rateFluctuations = [];

    // Formatting Helpers
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: 'PLN',
            minimumFractionDigits: 2
        }).format(value);
    };

    // Toggle Volatility Input
    const toggleVariableMode = () => {
        const isVariable = variableRateCheckbox.checked;
        if (isVariable) {
            volatilityGroup.classList.remove('hidden');
        } else {
            volatilityGroup.classList.add('hidden');
        }
        calculateGrowth();
    };

    // Calculation Logic
    const calculateGrowth = () => {
        const P = parseFloat(initialCapitalInput.value) || 0;
        const rBase = (parseFloat(interestRateInput.value) || 0) / 100;
        const volatility = (parseFloat(volatilityInput.value) || 0) / 100;
        const t = parseInt(yearsInput.value) || 1;
        const m = parseInt(frequencySelect.value) || 1;
        const isVariable = variableRateCheckbox.checked;

        const labels = [];
        const capitalData = [];
        const profitData = [];
        
        let currentTotal = P;
        
        // Reset or pad fluctuations array
        if (rateFluctuations.length < t + 1) {
            for (let i = rateFluctuations.length; i <= t; i++) {
                rateFluctuations[i] = (Math.random() * 2 - 1); // Random value between -1 and 1
            }
        }

        // Year 0
        labels.push(`Rok 0`);
        capitalData.push(P.toFixed(2));
        profitData.push((0).toFixed(2));

        // Calculate for each year
        for (let year = 1; year <= t; year++) {
            let yearlyRate = rBase;
            if (isVariable) {
                // Apply volatility fluctuation for this year
                yearlyRate += rateFluctuations[year] * volatility;
                // Ensure rate doesn't go below 0 for realistic simulation
                yearlyRate = Math.max(0, yearlyRate);
            }

            // Apply capitalization for one year at the yearly rate
            // FV = P_start * (1 + r/m)^m
            currentTotal = currentTotal * Math.pow((1 + yearlyRate / m), m);
            
            const profit = currentTotal - P;

            labels.push(`Rok ${year}`);
            capitalData.push(P.toFixed(2));
            profitData.push(profit.toFixed(2));
        }

        const finalValue = currentTotal;
        const totalProfit = currentTotal - P;

        updateUI(finalValue, totalProfit, labels, capitalData, profitData);
    };

    const updateUI = (finalValue, totalProfit, labels, capitalData, profitData) => {
        finalValueDisplay.textContent = formatCurrency(finalValue);
        totalProfitDisplay.textContent = `+${formatCurrency(totalProfit)}`;

        if (growthChart) {
            growthChart.data.labels = labels;
            growthChart.data.datasets[0].data = capitalData;
            growthChart.data.datasets[1].data = profitData;
            growthChart.update();
        } else {
            initChart(labels, capitalData, profitData);
        }
    };

    const initChart = (labels, capitalData, profitData) => {
        growthChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Kapitał początkowy',
                        data: capitalData,
                        backgroundColor: 'rgba(79, 70, 229, 0.1)',
                        borderColor: '#4f46e5',
                        borderWidth: 2,
                        stack: 'Stack 0',
                    },
                    {
                        label: 'Zysk z odsetek',
                        data: profitData,
                        backgroundColor: '#10b981',
                        borderRadius: 4,
                        stack: 'Stack 0',
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        padding: 12,
                        backgroundColor: '#1e293b',
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) label += ': ';
                                if (context.parsed.y !== null) {
                                    label += formatCurrency(context.parsed.y);
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        grid: { display: false },
                        ticks: { font: { family: 'Inter' } }
                    },
                    y: {
                        stacked: true,
                        grid: { color: '#f1f5f9' },
                        ticks: { 
                            font: { family: 'Inter' },
                            callback: (value) => value >= 1000 ? (value / 1000) + 'k' : value
                        }
                    }
                },
                interaction: { intersect: false, mode: 'index' },
                animation: { duration: 1000, easing: 'easeOutQuart' }
            }
        });
    };

    // Event Listeners
    [initialCapitalInput, interestRateInput, yearsInput, frequencySelect, volatilityInput].forEach(input => {
        input.addEventListener('input', calculateGrowth);
    });

    variableRateCheckbox.addEventListener('change', toggleVariableMode);

    // Initial Calculation
    calculateGrowth();
});
