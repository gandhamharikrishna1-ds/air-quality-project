document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Check - Protect Route
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }

    // 2. Elements Setup
    const logoutBtn = document.getElementById('logoutBtn');
    const analyzeForm = document.getElementById('analyzeForm');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const apiError = document.getElementById('apiError');
    
    const resultCard = document.getElementById('resultCard');
    const chartCard = document.getElementById('chartCard');
    
    // Result elements
    const riskIndicator = document.getElementById('riskIndicator');
    const riskText = document.getElementById('riskText');
    const scoreText = document.getElementById('scoreText');
    const recommendationText = document.getElementById('recommendationText');

    let aqiChartInstance = null;

    // 3. Logout Logic
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '/login.html';
    });

    // 4. Form Submit Logic
    analyzeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const pm25 = parseFloat(document.getElementById('pm25').value);
        const pm10 = parseFloat(document.getElementById('pm10').value);
        const no2 = parseFloat(document.getElementById('no2').value);

        apiError.textContent = '';
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = 'Analyzing...';

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ pm25, pm10, no2 })
            });

            if (response.status === 401 || response.status === 403) {
                // Token expired or invalid
                localStorage.removeItem('token');
                window.location.href = '/login.html';
                return;
            }

            const data = await response.json();

            if (response.ok) {
                updateUI(data);
            } else {
                apiError.textContent = data.message || 'Error communicating with server';
            }
        } catch (error) {
            console.error('Error:', error);
            apiError.textContent = 'Network error. Please make sure the server is running.';
        } finally {
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = 'Analyze Air Quality';
        }
    });

    // 5. Update UI Logic
    function updateUI(data) {
        // Show result cards
        resultCard.style.display = 'flex';
        chartCard.style.display = 'block';

        // Update Text
        scoreText.textContent = data.score;
        riskText.textContent = `${data.riskLevel} Risk`;
        recommendationText.textContent = data.recommendation;

        // Reset classes
        riskIndicator.className = 'risk-indicator';
        
        // Apply color based on risk
        if (data.riskLevel === 'Low') {
            riskIndicator.classList.add('low');
        } else if (data.riskLevel === 'Medium') {
            riskIndicator.classList.add('medium');
        } else if (data.riskLevel === 'High') {
            riskIndicator.classList.add('high');
        }

        // Update Chart
        updateChart(data.inputs, data.riskLevel);
    }

    // 6. Chart Logic
    function updateChart(inputs, riskLevel) {
        const ctx = document.getElementById('aqiChart').getContext('2d');
        
        // Define colors based on risk
        let barColor = 'rgba(34, 197, 94, 0.6)'; // Green default
        let borderColor = 'rgba(34, 197, 94, 1)';
        
        if (riskLevel === 'Medium') {
            barColor = 'rgba(234, 179, 8, 0.6)'; // Yellow
            borderColor = 'rgba(234, 179, 8, 1)';
        } else if (riskLevel === 'High') {
            barColor = 'rgba(239, 68, 68, 0.6)'; // Red
            borderColor = 'rgba(239, 68, 68, 1)';
        }

        // Destroy previous chart if it exists
        if (aqiChartInstance) {
            aqiChartInstance.destroy();
        }

        aqiChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['PM2.5', 'PM10', 'NO₂'],
                datasets: [{
                    label: 'Pollutant Levels (µg/m³)',
                    data: [inputs.pm25, inputs.pm10, inputs.no2],
                    backgroundColor: barColor,
                    borderColor: borderColor,
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
});
