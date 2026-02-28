let subjectsData = JSON.parse(localStorage.getItem("clarityBridgeData")) || null;

// ----------------------- STEP FLOW -----------------------
function nextEducation() {
    const region = document.getElementById("regionSelect").value;
    if (!region) return alert("Select a region");
    document.getElementById("regionSection").classList.add("hidden");
    document.getElementById("educationSection").classList.remove("hidden");
}

function nextGrade() {
    const level = document.getElementById("educationSelect").value;
    if (!level) return alert("Select education level");

    const gradeSelect = document.getElementById("gradeSelect");
    gradeSelect.innerHTML = "<option value=''>--Select Grade--</option>";

    if (level === "Junior School") {
        for (let i = 1; i <= 8; i++) gradeSelect.innerHTML += `<option value="${i}">Grade ${i}</option>`;
    } else if (level === "High School") {
        for (let i = 9; i <= 12; i++) gradeSelect.innerHTML += `<option value="${i}">Grade ${i}</option>`;
    } else {
        gradeSelect.innerHTML += `<option value="Other">Other</option>`;
    }

    document.getElementById("educationSection").classList.add("hidden");
    document.getElementById("gradeSection").classList.remove("hidden");
}

// ----------------------- SUBJECT SELECTION -----------------------
function nextSubjects() {
    const grade = document.getElementById("gradeSelect").value;
    if (!grade) return alert("Select a grade");

    const subjectContainer = document.getElementById("subjectContainer");
    subjectContainer.innerHTML = "";

    // Complete list with categories
    const subjects = {
        "Languages": ["English", "Kiswahili", "French"],
        "Sciences": ["Mathematics", "Integrated Science", "Biology", "Chemistry", "Physics"],
        "Technical": ["Pre-Technical Studies", "Computer Studies", "Home Science", "Agriculture"],
        "Humanities": ["History", "Geography", "C.R.E", "S.S.T", "Economics", "Business Studies"],
        "Arts & Sports": ["Art & Design", "Music", "Physical Education"]
    };

    for (let category in subjects) {
        const catDiv = document.createElement("div");
        catDiv.innerHTML = `<h3>${category}</h3>`;
        subjects[category].forEach(sub => {
            catDiv.innerHTML += `<label><input type="checkbox" value="${sub}"> ${sub}</label>`;
        });
        subjectContainer.appendChild(catDiv);
    }

    document.getElementById("gradeSection").classList.add("hidden");
    document.getElementById("subjectSection").classList.remove("hidden");
}

// ----------------------- DASHBOARD -----------------------
function initializeSubjects() {
    const checked = document.querySelectorAll("#subjectContainer input[type='checkbox']:checked");
    if (checked.length === 0) return alert("Select at least one subject");

    subjectsData = {};
    checked.forEach(box => {
        subjectsData[box.value] = {
            scores: [],
            target: 75
        };
    });

    saveData();
    showDashboard();
}

function showDashboard() {
    document.getElementById("subjectSection").classList.add("hidden");
    document.getElementById("dashboardSection").classList.remove("hidden");
    renderDashboard();
}

function renderDashboard() {
    const dashboard = document.getElementById("dashboard");
    dashboard.innerHTML = "";

    // Categorize subjects in dashboard
    const categories = {
        "Languages": [],
        "Sciences": [],
        "Technical": [],
        "Humanities": [],
        "Arts & Sports": []
    };

    for (let subject in subjectsData) {
        if (["English", "Kiswahili", "French"].includes(subject)) categories["Languages"].push(subject);
        else if (["Mathematics","Integrated Science","Biology","Chemistry","Physics"].includes(subject)) categories["Sciences"].push(subject);
        else if (["Pre-Technical Studies","Computer Studies","Home Science","Agriculture"].includes(subject)) categories["Technical"].push(subject);
        else if (["History","Geography","C.R.E","S.S.T","Economics","Business Studies"].includes(subject)) categories["Humanities"].push(subject);
        else if (["Art & Design","Music","Physical Education"].includes(subject)) categories["Arts & Sports"].push(subject);
    }

    for (let category in categories) {
        if (categories[category].length === 0) continue;

        const catDiv = document.createElement("div");
        catDiv.innerHTML = `<h2>${category}</h2>`;
        dashboard.appendChild(catDiv);

        categories[category].forEach(sub => {
            const info = subjectsData[sub];
            const avg = calculateAverage(info.scores);
            const progress = info.target ? Math.min((avg / info.target) * 100, 100) : 0;

            const card = document.createElement("div");
            card.className = "card";
            card.innerHTML = `
                <h3>${sub}</h3>
                <p>Average Score: ${avg}%</p>
                <p>Target: ${info.target}%</p>

                <div class="input-row">
                    <input type="number" placeholder="Add Score" id="score-${sub}">
                    <button onclick="addScore('${sub}')">Add</button>
                </div>

                <div class="input-row">
                    <input type="number" placeholder="Set Target" id="target-${sub}">
                    <button onclick="setTarget('${sub}')">Set</button>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill" style="width:${progress}%"></div>
                </div>
                <p>Progress Toward Target: ${progress.toFixed(1)}%</p>
                <p>Insight: ${generateInsight(info.scores, info.target)}</p>
            `;
            dashboard.appendChild(card);
        });
    }
}

// ----------------------- UTILITY -----------------------
function addScore(subject) {
    const input = document.getElementById(`score-${subject}`);
    const value = parseFloat(input.value);
    if (isNaN(value)) return;
    subjectsData[subject].scores.push(value);
    input.value = "";
    saveData();
    renderDashboard();
}

function setTarget(subject) {
    const input = document.getElementById(`target-${subject}`);
    const value = parseFloat(input.value);
    if (isNaN(value)) return;
    subjectsData[subject].target = value;
    input.value = "";
    saveData();
    renderDashboard();
}

function calculateAverage(scores) {
    if (scores.length === 0) return 0;
    return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
}

function generateInsight(scores, target) {
    if (scores.length === 0) return "No scores yet";
    const avg = calculateAverage(scores);
    if (avg >= target) return "Excellent! Keep it up 💪";
    if (avg >= target * 0.8) return "Good, focus on improving weak areas ⚡";
    return "Needs attention. Revise more 🔥";
}

function saveData() {
    localStorage.setItem("clarityBridgeData", JSON.stringify(subjectsData));
}

function resetAll() {
    localStorage.removeItem("clarityBridgeData");
    location.reload();
}

if (subjectsData) showDashboard();
