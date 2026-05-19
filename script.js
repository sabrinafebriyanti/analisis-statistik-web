let data = JSON.parse(localStorage.getItem("data")) || [];
let chart;
let monthlyTarget = Number(localStorage.getItem("monthlyTarget")) || 10000000;

/* =========================
   AUTHENTICATION (LOGIN)
========================= */
let users = JSON.parse(localStorage.getItem("users")) || [{ username: "admin", password: "admin123" }];
let isRegisterMode = false;

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    document.getElementById("auth-btn").innerText = isRegisterMode ? "Daftar" : "Masuk";
    document.getElementById("auth-toggle-text").innerText = isRegisterMode ? "Sudah punya akun?" : "Belum punya akun?";
    document.getElementById("auth-toggle-btn").innerText = isRegisterMode ? "Masuk di sini" : "Daftar di sini";
    document.getElementById("login-error").style.display = "none";
}

function togglePassword() {
    let passInput = document.getElementById("password-input");
    let eyeIcon = document.getElementById("eye-icon");
    if (passInput.type === "password") {
        passInput.type = "text";
        eyeIcon.innerText = "🙈"; // Monyet tutup mata / atau icon lain untuk Hide
    } else {
        passInput.type = "password";
        eyeIcon.innerText = "👁️"; // Mata terbuka untuk Show
    }
}

function handleAuth() {
    if (isRegisterMode) {
        register();
    } else {
        login();
    }
}

function checkLogin() {
    let currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
        document.getElementById("login-screen").style.display = "none";
        document.getElementById("main-app").style.display = "block";
        document.getElementById("user-greeting").innerText = "Halo, " + currentUser + "!";
        document.getElementById("user-greeting").style.display = "block";
    } else {
        document.getElementById("login-screen").style.display = "flex";
        document.getElementById("main-app").style.display = "none";
        document.getElementById("user-greeting").style.display = "none";
    }
}

function login() {
    let inputUsername = document.getElementById("username-input").value.trim();
    let inputPass = document.getElementById("password-input").value;

    if (!inputUsername || !inputPass) {
        showAuthError("Nama pengguna dan kata sandi harus diisi!");
        return;
    }

    let user = users.find(u => u.username === inputUsername && u.password === inputPass);

    if (user) {
        localStorage.setItem("currentUser", inputUsername);
        document.getElementById("username-input").value = "";
        document.getElementById("password-input").value = "";
        document.getElementById("login-error").style.display = "none";
        checkLogin();
    } else {
        showAuthError("Nama pengguna atau kata sandi salah!");
    }
}

function register() {
    let inputUsername = document.getElementById("username-input").value.trim();
    let inputPass = document.getElementById("password-input").value;

    if (!inputUsername || !inputPass) {
        showAuthError("Nama pengguna dan kata sandi harus diisi!");
        return;
    }

    let userExists = users.some(u => u.username === inputUsername);
    if (userExists) {
        showAuthError("Nama pengguna sudah terdaftar!");
        return;
    }

    users.push({ username: inputUsername, password: inputPass });
    localStorage.setItem("users", JSON.stringify(users));

    localStorage.setItem("currentUser", inputUsername);
    document.getElementById("username-input").value = "";
    document.getElementById("password-input").value = "";
    document.getElementById("login-error").style.display = "none";
    checkLogin();
}

function showAuthError(msg) {
    let errEl = document.getElementById("login-error");
    errEl.innerText = msg;
    errEl.style.display = "block";
}

function logout() {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
        localStorage.removeItem("currentUser");
        checkLogin();
    }
}

// Allow pressing Enter to login
document.getElementById("password-input")?.addEventListener("keypress", function (e) {
    if (e.key === "Enter") handleAuth();
});
document.getElementById("username-input")?.addEventListener("keypress", function (e) {
    if (e.key === "Enter") handleAuth();
});

// Allow pressing Enter to add data
document.getElementById("input")?.addEventListener("keypress", function (e) {
    if (e.key === "Enter") add();
});

/* =========================
   SPA NAVIGATION
========================= */
function switchPage(pageId) {
    // Hide all pages
    document.querySelectorAll(".page-section").forEach(page => {
        page.style.display = "none";
        page.classList.remove("active-page");
    });

    // Remove active class from all nav buttons
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    // Show target page
    document.getElementById(pageId).style.display = "block";
    document.getElementById(pageId).classList.add("active-page");

    // Add active class to clicked button
    event.currentTarget.classList.add("active");
}

/* =========================
   THEME MANAGEMENT
========================= */
function initTheme() {
    let savedTheme = localStorage.getItem("theme") || "dark";
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        document.getElementById("theme-toggle").innerHTML = '<span class="icon">☀️</span>';
    } else {
        document.body.classList.remove("light-mode");
        document.getElementById("theme-toggle").innerHTML = '<span class="icon">🌙</span>';
    }
}

function toggleTheme() {
    let isLight = document.body.classList.toggle("light-mode");
    let toggleBtn = document.getElementById("theme-toggle");

    if (isLight) {
        localStorage.setItem("theme", "light");
        toggleBtn.innerHTML = '<span class="icon">☀️</span>';
    } else {
        localStorage.setItem("theme", "dark");
        toggleBtn.innerHTML = '<span class="icon">🌙</span>';
    }

    chartUpdate();
}

/* =========================
   CALENDAR WIDGET
========================= */
let currDate = new Date();
let currMonth = currDate.getMonth();
let currYear = currDate.getFullYear();

const monthsName = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function renderCalendar() {
    const datesContainer = document.getElementById("calendar-dates");
    const monthYearText = document.getElementById("calendar-month-year");

    datesContainer.innerHTML = "";
    monthYearText.innerText = `${monthsName[currMonth]} ${currYear}`;

    // Get first day of the month (0 = Sun, 1 = Mon, etc)
    let firstDay = new Date(currYear, currMonth, 1).getDay();
    // Adjust to make Monday = 0
    firstDay = firstDay === 0 ? 6 : firstDay - 1;

    // Get number of days in the month
    let daysInMonth = new Date(currYear, currMonth + 1, 0).getDate();

    // Create empty slots for previous month's trailing days
    for (let i = 0; i < firstDay; i++) {
        datesContainer.innerHTML += `<div class="cal-date empty"></div>`;
    }

    // Today's date reference
    let today = new Date();

    // Fill the actual days
    for (let i = 1; i <= daysInMonth; i++) {
        let isToday = (i === today.getDate() && currMonth === today.getMonth() && currYear === today.getFullYear());
        let activeClass = isToday ? "today" : "";
        datesContainer.innerHTML += `<div class="cal-date ${activeClass}">${i}</div>`;
    }
}

function prevMonth() {
    currMonth--;
    if (currMonth < 0) {
        currMonth = 11;
        currYear--;
    }
    renderCalendar();
}

function nextMonth() {
    currMonth++;
    if (currMonth > 11) {
        currMonth = 0;
        currYear++;
    }
    renderCalendar();
}

/* =========================
   FORMAT RUPIAH
========================= */
function formatRupiah(num) {
    return "Rp " + new Intl.NumberFormat("id-ID").format(num);
}

/* =========================
   CORE LOGIC: ADD, DEL, RENDER, STATS
========================= */
function editTarget() {
    let input = prompt("Masukkan target bulanan baru (hanya angka):", monthlyTarget);
    if (input !== null && !isNaN(input) && input > 0) {
        monthlyTarget = Number(input);
        localStorage.setItem("monthlyTarget", monthlyTarget);
        stats();
    }
}

function add() {
    let input = document.getElementById("input");
    let val = Number(input.value);

    if (!val || val <= 0) return;

    let now = new Date();

    data.push({
        value: val,
        date: now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        rawDate: now.toISOString().split("T")[0],
        time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    });

    input.value = "";

    save();
    render();
    stats();
    chartUpdate();
}

function deleteItem(index) {
    data.splice(index, 1);
    save();
    render();
    stats();
    chartUpdate();
}

function render() {
    // Render goes to both dashboard (if needed) and history page.
    let lists = document.querySelectorAll(".list");

    lists.forEach(list => {
        list.innerHTML = "";

        if (data.length === 0) {
            list.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding: 20px;">Belum ada data penjualan.</div>`;
            return;
        }

        let reversedData = [...data].reverse();

        // If it's the recent-list on dashboard, limit to 5 items
        let displayData = list.id === "recent-list" ? reversedData.slice(0, 5) : reversedData;

        displayData.forEach((d, i) => {
            // Correct the original index mapping
            let originalIndex = data.length - 1 - i;
            list.innerHTML += `
                <div class="item">
                    <div class="item-info">
                        <span class="item-val">📦 ${formatRupiah(d.value)}</span>
                        <span class="item-date">📅 ${d.date} • 🕒 ${d.time}</span>
                    </div>
                    <button class="btn-del" onclick="deleteItem(${originalIndex})" title="Hapus Data">
                        Hapus
                    </button>
                </div>
            `;
        });
    });
}

function stats() {
    let values = data.map(d => Number(d.value));

    let total = values.reduce((a, b) => a + b, 0);
    let avg = values.length ? total / values.length : 0;
    let max = values.length ? Math.max(...values) : 0;
    let min = values.length ? Math.min(...values) : 0;

    // MEDIAN
    let sortedValues = [...values].sort((a, b) => a - b);
    let median = 0;
    if (sortedValues.length > 0) {
        let mid = Math.floor(sortedValues.length / 2);
        if (sortedValues.length % 2 === 0) {
            median = (sortedValues[mid - 1] + sortedValues[mid]) / 2;
        } else {
            median = sortedValues[mid];
        }
    }

    // MODUS
    let modeMap = {};
    let maxCount = 0;
    let mode = 0;
    values.forEach(v => {
        modeMap[v] = (modeMap[v] || 0) + 1;
        if (modeMap[v] > maxCount) {
            maxCount = modeMap[v];
            mode = v;
        }
    });
    let modeText = "Rp 0";
    if (values.length > 0) {
        if (maxCount > 1 || values.length === 1) {
            modeText = formatRupiah(mode);
        } else {
            modeText = "Tidak ada";
        }
    }

    document.getElementById("total").innerText = formatRupiah(total);
    document.getElementById("avg").innerText = formatRupiah(avg.toFixed(0));
    document.getElementById("median").innerText = formatRupiah(median.toFixed(0));
    document.getElementById("modus").innerText = modeText;
    document.getElementById("max").innerText = formatRupiah(max);
    document.getElementById("min").innerText = formatRupiah(min);

    let todayRaw = new Date().toISOString().split("T")[0];

    let daily = data
        .filter(d => d.rawDate === todayRaw)
        .reduce((a, b) => a + b.value, 0);

    document.getElementById("daily").innerText = formatRupiah(daily);

    // TARGET BULANAN LOGIC
    let now = new Date();
    let currMonthStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, '0');

    let monthlyTotal = data
        .filter(d => d.rawDate.startsWith(currMonthStr))
        .reduce((a, b) => a + b.value, 0);

    let percentage = (monthlyTotal / monthlyTarget) * 100;
    let displayPercentage = percentage > 100 ? 100 : percentage;

    let targetValueEl = document.getElementById("target-value");
    if (targetValueEl) {
        targetValueEl.innerText = formatRupiah(monthlyTarget);
        document.getElementById("target-current").innerText = "Terkumpul: " + formatRupiah(monthlyTotal);
        document.getElementById("target-percentage").innerText = percentage.toFixed(1) + "%";
        document.getElementById("target-progress").style.width = displayPercentage + "%";

        if (percentage >= 100) {
            document.getElementById("target-progress").style.background = "linear-gradient(90deg, #10b981, #34d399)";
            document.getElementById("target-progress").style.boxShadow = "0 0 10px rgba(16, 185, 129, 0.5)";
        } else {
            document.getElementById("target-progress").style.background = "linear-gradient(90deg, var(--accent-cyan), var(--accent-blue))";
            document.getElementById("target-progress").style.boxShadow = "0 0 10px rgba(6, 182, 212, 0.5)";
        }
    }
}

/* =========================
   CHART UPDATE
========================= */
function chartUpdate() {
    let canvas = document.getElementById("chart");
    if (!canvas) return; // Prevent error if canvas not found

    let ctx = canvas.getContext('2d');

    if (chart) chart.destroy();

    let isLightMode = document.body.classList.contains("light-mode");
    let textColor = isLightMode ? '#475569' : '#94a3b8';
    let titleColor = isLightMode ? '#1e293b' : '#ffffff';
    let gridColor = isLightMode ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';
    let tooltipBg = isLightMode ? 'rgba(255, 255, 255, 0.95)' : 'rgba(15, 23, 42, 0.9)';
    let tooltipText = isLightMode ? '#1e293b' : '#ffffff';

    let gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.6)');
    gradient.addColorStop(1, 'rgba(6, 182, 212, 0.0)');

    // Group data by date for daily recap
    let dailyData = {};
    data.forEach(d => {
        // Gunakan rawDate (YYYY-MM-DD) agar konsisten, kemudian ubah formatnya untuk label
        let label = d.rawDate;
        if (!dailyData[label]) dailyData[label] = 0;
        dailyData[label] += d.value;
    });

    let chartLabels = Object.keys(dailyData).map(dateStr => {
        let parts = dateStr.split("-"); // [YYYY, MM, DD]
        return parts[2] + "/" + parts[1]; // "DD/MM"
    });
    let chartValues = Object.values(dailyData);

    // Jika data hanya 1 hari, tambahkan titik "Awal" bernilai 0 agar garis grafik bisa terbentuk
    if (chartLabels.length === 1) {
        chartLabels.unshift("Awal");
        chartValues.unshift(0);
    }

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: chartLabels.length > 0 ? chartLabels : ["Belum ada data"],
            datasets: [{
                label: "Total Penjualan Harian",
                data: chartValues.length > 0 ? chartValues : [0],
                borderColor: '#06b6d4',
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#ec4899',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#ec4899',
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: { color: textColor, font: { family: "'Poppins', sans-serif", size: 13 }, usePointStyle: true, pointStyle: 'circle' }
                },
                title: {
                    display: true,
                    text: 'Grafik Penjualan Terkini',
                    color: titleColor,
                    font: { family: "'Poppins', sans-serif", size: 15, weight: 'bold' },
                    padding: { top: 5, bottom: 15 }
                },
                tooltip: {
                    backgroundColor: tooltipBg,
                    titleColor: tooltipText,
                    bodyColor: tooltipText,
                    borderColor: isLightMode ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: { label: function (context) { return formatRupiah(context.raw); } }
                }
            },
            scales: {
                x: { grid: { display: false, drawBorder: false }, ticks: { color: textColor, font: { family: "'Poppins', sans-serif" } } },
                y: {
                    grid: { color: gridColor, drawBorder: false }, ticks: {
                        color: textColor, font: { family: "'Poppins', sans-serif" },
                        callback: function (value) {
                            if (value >= 1000000) return (value / 1000000) + 'M';
                            if (value >= 1000) return (value / 1000) + 'K';
                            return value;
                        }
                    }
                }
            }
        }
    });
}

function exportToCSV() {
    if (data.length === 0) {
        alert("Belum ada data untuk diekspor!");
        return;
    }

    let csv = "Tanggal,Waktu,Nominal (Rp)\n";
    data.forEach(d => {
        csv += `${d.date},${d.time},${d.value}\n`;
    });

    let blob = new Blob([csv], { type: 'text/csv' });
    let url = window.URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'riwayat_pembukuan.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function save() { localStorage.setItem("data", JSON.stringify(data)); }

function reset() {
    if (confirm("Apakah Anda yakin ingin menghapus semua data?")) {
        data = [];
        save();
        render();
        stats();
        chartUpdate();
    }
}

/* =========================
   INITIALIZATION
========================= */
window.onload = function () {
    initTheme();
    checkLogin();
    renderCalendar();
    render();
    stats();

    // Slight delay to ensure canvas is ready if hidden
    setTimeout(chartUpdate, 100);
};