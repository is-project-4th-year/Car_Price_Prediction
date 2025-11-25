const API_URL = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', async () => {
    // Theme Toggle Logic
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    // Check local storage
    if (localStorage.getItem('theme') === 'light') {
        body.classList.add('light-mode');
        if (themeToggle) { // Check if themeToggle exists before setting textContent
            themeToggle.textContent = '☀️';
        }
    } else {
        if (themeToggle) { // Default to dark mode if no theme or dark is set
            themeToggle.textContent = '🌙';
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const isLight = body.classList.contains('light-mode');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            themeToggle.textContent = isLight ? '☀️' : '🌙';
            // Re-render chart if on admin page to update colors
            if (window.location.pathname === '/admin') {
                setupAdminPage();
            }
        });
    }

    // Page specific logic
    const path = window.location.pathname;

    if (path === '/' || path === '/estimation') {
        setupEstimationPage();
    } else if (path === '/admin') {
        checkAuth();
        setupAdminPage();
    } else if (path === '/login.html' || path === '/login') {
        setupLoginPage();
    }
});

function checkAuth() {
    const isAuthenticated = sessionStorage.getItem('admin_auth');
    if (isAuthenticated !== 'true') {
        window.location.href = '/login.html';
    }
}

function setupLoginPage() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('errorMsg');

        if (password === 'password1234') {
            sessionStorage.setItem('admin_auth', 'true');
            window.location.href = '/admin';
        } else {
            errorMsg.style.display = 'block';
        }
    });
}

async function setupEstimationPage() {
    const makeSelect = document.getElementById('make');
    if (!makeSelect) return; // Not on estimation page

    const modelSelect = document.getElementById('model');
    const transmissionSelect = document.getElementById('transmission');
    const localForeignSelect = document.getElementById('local_foreign');
    const engineCapacitySelect = document.getElementById('engine_capacity');

    let modelsByMake = {};

    // Fetch initial data
    try {
        const response = await fetch(`${API_URL}/data`);
        const data = await response.json();

        // Populate Makes
        data.makes.forEach(make => {
            const option = document.createElement('option');
            option.value = make;
            option.textContent = make;
            makeSelect.appendChild(option);
        });

        // Store models map
        modelsByMake = data.models_by_make;

        // Populate Transmissions
        data.transmissions.forEach(trans => {
            const option = document.createElement('option');
            option.value = trans;
            option.textContent = trans;
            transmissionSelect.appendChild(option);
        });

        // Populate Local/Foreign
        data.local_foreign.forEach(lf => {
            const option = document.createElement('option');
            option.value = lf;
            option.textContent = lf;
            localForeignSelect.appendChild(option);
        });

        // Populate Engine Capacity Ranges
        data.engine_capacity_ranges.forEach(range => {
            const option = document.createElement('option');
            option.value = range;
            option.textContent = range;
            engineCapacitySelect.appendChild(option);
        });

    } catch (error) {
        console.error('Error fetching data:', error);
        // alert('Failed to load vehicle data. Please ensure the backend server is running.');
    }

    // Handle Make change
    makeSelect.addEventListener('change', (e) => {
        const make = e.target.value;
        modelSelect.innerHTML = '<option value="">Select Model</option>';

        if (make && modelsByMake[make]) {
            modelsByMake[make].forEach(model => {
                const option = document.createElement('option');
                option.value = model;
                option.textContent = model;
                modelSelect.appendChild(option);
            });
            modelSelect.disabled = false;
        } else {
            modelSelect.disabled = true;
        }
    });

    // Handle Form Submission
    const form = document.getElementById('estimationForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            const payload = Object.fromEntries(formData.entries());

            // Convert year to int
            payload.manufacture_year = parseInt(payload.manufacture_year);

            try {
                const btn = form.querySelector('button');
                const originalText = btn.textContent;
                btn.textContent = 'Estimating...';
                btn.disabled = true;

                const response = await fetch(`${API_URL}/predict`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                // Update UI
                document.getElementById('priceValue').textContent = `KES ${result.estimated_price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
                document.getElementById('resultCard').style.display = 'block';

                // Update Tags
                const tagsContainer = document.getElementById('featureTags');
                tagsContainer.innerHTML = '';
                Object.entries(payload).forEach(([key, value]) => {
                    const tag = document.createElement('div');
                    tag.className = 'tag';
                    tag.textContent = `${key.replace('_', ' ')}: ${value}`;
                    tagsContainer.appendChild(tag);
                });

                // Update Local Stats
                updateLocalStats(result.estimated_price, payload.make);

                // Scroll to result
                document.getElementById('resultCard').scrollIntoView({ behavior: 'smooth' });

                btn.textContent = originalText;
                btn.disabled = false;

            } catch (error) {
                console.error('Error predicting:', error);
                alert('Failed to get estimation. Please try again.');
                form.querySelector('button').disabled = false;
                form.querySelector('button').textContent = 'Get Estimate';
            }
        });
    }
}

function updateLocalStats(price, make) {
    const stats = JSON.parse(localStorage.getItem('autovalue_stats') || '{"count": 0, "totalPrice": 0, "makes": {}}');

    stats.count++;
    stats.totalPrice += price;
    stats.makes[make] = (stats.makes[make] || 0) + 1;

    localStorage.setItem('autovalue_stats', JSON.stringify(stats));
}

function setupAdminPage() {
    const stats = JSON.parse(localStorage.getItem('autovalue_stats') || '{"count": 0, "totalPrice": 0, "makes": {}}');

    document.getElementById('totalEstimations').textContent = stats.count;

    const avg = stats.count > 0 ? Math.round(stats.totalPrice / stats.count) : 0;
    document.getElementById('avgPrice').textContent = 'KES ' + avg.toLocaleString();

    let popular = '-';
    let maxCount = 0;
    const sortedMakes = Object.entries(stats.makes).sort((a, b) => b[1] - a[1]);

    if (sortedMakes.length > 0) {
        popular = sortedMakes[0][0];
    }
    document.getElementById('mostPopularMake').textContent = popular;

    // Chart.js
    const chartContainer = document.getElementById('chartContainer');
    if (!chartContainer) return;

    let existingCanvas = document.getElementById('makesChart');
    if (existingCanvas) {
        existingCanvas.remove(); // Remove existing chart to re-render
    }

    const ctx = document.createElement('canvas');
    ctx.id = 'makesChart'; // Add an ID for easy removal
    ctx.style.marginTop = '1rem';
    chartContainer.appendChild(ctx);

    const top5Makes = sortedMakes.slice(0, 5);

    const isLightMode = document.body.classList.contains('light-mode');
    const textColor = isLightMode ? '#333' : 'white';
    const gridColor = isLightMode ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top5Makes.map(m => m[0]),
            datasets: [{
                label: 'Number of Estimations',
                data: top5Makes.map(m => m[1]),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                },
                title: {
                    display: true,
                    text: 'Top 5 Popular Makes',
                    color: textColor
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                }
            }
        }
    });
}
