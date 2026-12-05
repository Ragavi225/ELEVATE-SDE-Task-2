
const requestForm = document.getElementById("requestForm");

if (requestForm) {

    requestForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const city = document.getElementById("city").value.trim();
        const state = document.getElementById("state").value;

        const gender = document.querySelector(
            'input[name="gender"]:checked'
        );

        if (!name || !phone || !city || !state || !gender) {
            alert("Please fill all the fields.");
            return;
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Please enter a valid 10-digit phone number.");
            return;
        }

        const applications = JSON.parse(
            localStorage.getItem("applications") || "[]"
        );

        const newNumber = applications.length + 1;

        const applicationID =
            "APP-" + String(newNumber).padStart(4, "0");

        const application = {
            id: applicationID,
            name: name,
            phone: phone,
            gender: gender.value,
            city: city,
            state: state,
            status: "Pending",
            date: new Date().toLocaleDateString()
        };

        applications.push(application);

        localStorage.setItem(
            "applications",
            JSON.stringify(applications)
        );

        document.getElementById("applicationId").textContent =
            "Application ID: #" + applicationID;

        document.getElementById("successMessage").hidden = false;

        requestForm.reset();

    });

}

const trackForm = document.getElementById("trackForm");

if (trackForm) {

    trackForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const enteredID = document.getElementById("applicationID")
            .value.trim().toUpperCase();

        const applications = JSON.parse(
            localStorage.getItem("applications") || "[]"
        );

        const application = applications.find(function(item) {
            return item.id === enteredID;
        });

        const result = document.getElementById("trackResult");
        const error = document.getElementById("trackError");

        result.hidden = true;
        error.hidden = true;

        if (application) {

            document.getElementById("resultID").textContent =
                application.id;

            document.getElementById("resultName").textContent =
                application.name;

            document.getElementById("resultStatus").textContent =
                application.status;

            document.getElementById("resultDate").textContent =
                application.date;

            result.hidden = false;

        } else {

            error.hidden = false;

        }

    });

}

const verifyForm = document.getElementById("verifyForm");

if (verifyForm) {
    verifyForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const certificateId = document
            .getElementById("certificateId")
            .value.trim();

        const certificates = JSON.parse(
            localStorage.getItem("certificates") || "[]"
        );

        const certificate = certificates.find(
            item => item.id.toLowerCase() === certificateId.toLowerCase()
        );

        const result = document.getElementById("verifyResult");
        const error = document.getElementById("verifyError");

        result.style.display = "none";
        error.textContent = "";

        if (certificate) {
            document.getElementById("verifyName").textContent =
                certificate.name;

            document.getElementById("verifyPhone").textContent =
                certificate.phone;

            document.getElementById("verifyDate").textContent =
                certificate.issuedOn;

            document.getElementById("verifyStatus").textContent =
                certificate.status;

            result.style.display = "block";
        } else {
            error.textContent = "Certificate not found. Please check the ID.";
        }
    });
}

const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("adminUsername").value;
        const password = document.getElementById("adminPassword").value;
        const message = document.getElementById("loginMessage");

        if (username === "admin" && password === "admin") {
            sessionStorage.setItem("adminLoggedIn", "true");
            window.location.href = "admin-applications.html";
        } else {
            message.textContent = "Invalid username or password.";
        }
    });
}

const applicationsBody = document.getElementById("applicationsBody");

if (applicationsBody) {
    function displayApplications() {
        const applications = JSON.parse(
            localStorage.getItem("applications") || "[]"
        );

        applicationsBody.innerHTML = "";

        if (applications.length === 0) {
            applicationsBody.innerHTML =
                '<tr><td colspan="8">No applications found.</td></tr>';
            return;
        }

        applications.forEach((app, index) => {
            const row = document.createElement("tr");

            const values = [
                app.id, app.name, app.phone, app.gender,
                app.city, app.state, app.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            if (app.status === "Pending") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "Issue";
                approveButton.className = "approve-btn";
                approveButton.addEventListener("click", () => {
                    approveApplication(index);
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.className = "reject-btn";
                rejectButton.addEventListener("click", () => {
                    rejectApplication(index);
                });

                actionCell.append(approveButton, rejectButton);
            } else {
                actionCell.textContent = "Completed";
            }

            row.appendChild(actionCell);
            applicationsBody.appendChild(row);
        });
    }

    function approveApplication(index) {
        const applications = JSON.parse(
            localStorage.getItem("applications") || "[]"
        );

        const app = applications[index];
        app.status = "Approved";

        const certificates = JSON.parse(
            localStorage.getItem("certificates") || "[]"
        );

        const certificateId = "CERT-" + String(Date.now());

        certificates.push({
            id: certificateId,
            name: app.name,
            phone: app.phone,
            city: app.city,
            state: app.state,
            issuedOn: new Date().toLocaleDateString(),
            status: "Valid"
        });

        app.certificateId = certificateId;

        localStorage.setItem("applications", JSON.stringify(applications));
        localStorage.setItem("certificates", JSON.stringify(certificates));

        displayApplications();
        alert("Application approved! Certificate ID: " + certificateId);
    }

    function rejectApplication(index) {
        const applications = JSON.parse(
            localStorage.getItem("applications") || "[]"
        );

        applications[index].status = "Rejected";

        localStorage.setItem("applications", JSON.stringify(applications));

        displayApplications();
        alert("Application rejected.");
    }

    displayApplications();
}

const certificatesBody = document.getElementById("certificatesBody");

if (certificatesBody) {
    function displayCertificates() {
        const certificates = JSON.parse(
            localStorage.getItem("certificates") || "[]"
        );

        certificatesBody.innerHTML = "";

        if (certificates.length === 0) {
            certificatesBody.innerHTML =
                '<tr><td colspan="8">No certificates issued yet.</td></tr>';
            return;
        }

        certificates.forEach((certificate, index) => {
            const row = document.createElement("tr");

            const values = [
                certificate.id,
                certificate.name,
                certificate.phone,
                certificate.city,
                certificate.state,
                certificate.issuedOn,
                certificate.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            if (certificate.status === "Valid") {
                const revokeButton = document.createElement("button");

                revokeButton.textContent = "Revoke";
                revokeButton.className = "reject-btn";

                revokeButton.addEventListener("click", () => {
                    revokeCertificate(index);
                });

                actionCell.appendChild(revokeButton);
            } else {
                actionCell.textContent = "Revoked";
            }

            row.appendChild(actionCell);
            certificatesBody.appendChild(row);
        });
    }

    function revokeCertificate(index) {
        const certificates = JSON.parse(
            localStorage.getItem("certificates") || "[]"
        );

        certificates[index].status = "Revoked";

        localStorage.setItem(
            "certificates",
            JSON.stringify(certificates)
        );

        displayCertificates();
        alert("Certificate revoked successfully.");
    }

    displayCertificates();
}
