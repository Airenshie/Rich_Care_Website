const QUEUE_KEY = "richcareQueues";
const APPOINTMENT_KEY = "richcareAppointments";
const COUNTER_KEY = "richcareQueueCounter";

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[char]);
}

let patients = getData(QUEUE_KEY);

if (patients.length === 0) {
    const oldPatients = getData("richcareQueueList");
    if (oldPatients.length) {
        patients = oldPatients.map(p => ({
            queueNumber: p.queueNumber || p.number,
            number: p.number || p.queueNumber,
            name: p.name,
            schoolId: p.schoolId,
            contact: p.contact || "",
            type: p.type || "",
            service: p.service,
            reason: p.reason || "",
            status: p.status || "Waiting"
        }));
        localStorage.setItem(QUEUE_KEY, JSON.stringify(patients));
    }
}

function nextCounter() {
    let count = Number(localStorage.getItem(COUNTER_KEY)) || 0;
    patients.forEach(p => {
        const n = Number(String(p.queueNumber || p.number || "").replace("RC-", ""));
        if (n > count) count = n;
    });
    return count;
}

let queueCounter = nextCounter();

const queueForm = document.getElementById("queueForm");

if (queueForm) {
    queueForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const schoolId = document.getElementById("schoolId").value.trim();
        const type = document.getElementById("patientType").value;
        const contact = document.getElementById("contact").value.trim();
        const service = document.getElementById("service").value;
        const reason = document.getElementById("reason").value.trim();

        if (!name || !schoolId || !type || !service) {
            alert("Please complete all required fields.");
            return;
        }

        queueCounter++;
        const queueNumber = "RC-" + String(queueCounter).padStart(3, "0");

        const patient = {
            queueNumber,
            number: queueNumber,
            name,
            schoolId,
            contact,
            type,
            service,
            reason,
            status: "Waiting"
        };

        patients.push(patient);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(patients));
        localStorage.setItem(COUNTER_KEY, queueCounter);

        document.getElementById("ticketNumber").textContent = queueNumber;
        document.getElementById("ticketName").textContent = name;
        document.getElementById("ticketService").textContent = service;
        document.getElementById("ticketType").textContent = type;
        document.getElementById("ticketStatus").textContent = "Waiting";

        const ticket = document.getElementById("ticketResult");
        ticket.classList.remove("hidden");
        ticket.style.display = "block";
        ticket.scrollIntoView({ behavior: "smooth", block: "center" });

        queueForm.reset();
    });
}

function checkStatus() {
    const search = document.getElementById("searchTicket").value.trim().toUpperCase();
    const output = document.getElementById("statusResult");

    if (!search) {
        output.textContent = "Please enter your queue number.";
        return;
    }

    const currentPatients = getData(QUEUE_KEY);
    const patient = currentPatients.find(p =>
        (p.queueNumber || p.number) === search
    );

    if (!patient) {
        output.textContent = "Queue number not found.";
        return;
    }

    output.innerHTML = `
        <div class="ticket">
            <h3>Queue Information</h3>
            <h1>${escapeHTML(patient.queueNumber || patient.number)}</h1>
            <p>Patient: <strong>${escapeHTML(patient.name)}</strong></p>
            <p>Service: <strong>${escapeHTML(patient.service)}</strong></p>
            <p>Status: <strong>${escapeHTML(patient.status)}</strong></p>
        </div>
    `;
}

function printTicket() {
    window.print();
}

function toggleMenu() {
    document.getElementById("navMenu")?.classList.toggle("show");
}

const appointmentForm = document.getElementById("appointmentForm");

if (appointmentForm) {
    appointmentForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const appointment = {
            name: document.getElementById("appointmentName").value.trim(),
            schoolId: document.getElementById("appointmentId").value.trim(),
            contact: document.getElementById("appointmentContact").value.trim(),
            date: document.getElementById("appointmentDate").value,
            time: document.getElementById("appointmentTime").value,
            reason: document.getElementById("appointmentReason").value.trim(),
            status: "Pending"
        };

        const appointments = getData(APPOINTMENT_KEY);
        appointments.push(appointment);
        localStorage.setItem(APPOINTMENT_KEY, JSON.stringify(appointments));

        document.getElementById("appointmentMessage").textContent =
            "Your appointment request has been submitted successfully.";

        const result = document.getElementById("appointmentResult");
        result.classList.remove("hidden");
        result.style.display = "block";
        result.scrollIntoView({ behavior: "smooth", block: "center" });

        appointmentForm.reset();
    });
                             }