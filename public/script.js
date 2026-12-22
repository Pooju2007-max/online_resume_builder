const form = document.getElementById("resumeForm");
let editingResumeId = null;

const fields = [
    "full_name",
    "email",
    "phone",
    "location",
    "linkedin",
    "portfolio",
    "summary",
    "objective",
    "education",
    "experience",
    "projects",
    "technical",
    "soft",
    "certifications",
    "achievements",
    "languages",
    "activities"
];
// VALIDATE RESUME INPUTS
function validateResume(data) {

    // Name validation
    if (!data.full_name || data.full_name.length < 2) {
        return "Please enter a valid full name (at least 2 characters).";
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(data.email)) {
        return "Please enter a valid email address.";
    }

    // Phone validation
    const phoneDigits = data.phone.replace(/\D/g, "");

    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        return "Please enter a valid phone number (10–15 digits).";
    }

    // LinkedIn validation
    if (data.linkedin) {
        try {
            const url = new URL(data.linkedin);

            if (!["http:", "https:"].includes(url.protocol)) {
                return "Please enter a valid LinkedIn URL.";
            }
        } catch {
            return "Please enter a valid LinkedIn URL.";
        }
    }

    // Portfolio validation
    if (data.portfolio) {
        try {
            const url = new URL(data.portfolio);

            if (!["http:", "https:"].includes(url.protocol)) {
                return "Please enter a valid Portfolio/GitHub URL.";
            }
        } catch {
            return "Please enter a valid Portfolio/GitHub URL.";
        }
    }

    return "";
}

// Safely display user-entered text in the preview
function setText(id, value) {
    document.getElementById(id).textContent =
        value || "Not provided";
}

// Update resume preview
function showPreview() {

    const data = {};

    fields.forEach(field => {
        data[field] = document.getElementById(field).value.trim();
    });
    // Check all inputs before saving


    setText("p_name", data.full_name || "Your Name");

    const contact = [
        data.email,
        data.phone,
        data.location
    ].filter(Boolean).join(" | ");

    setText("p_contact", contact || "Email | Phone | Location");

    setText("p_summary", data.summary);
    setText("p_objective", data.objective);
    setText("p_education", data.education);
    setText("p_experience", data.experience);
    setText("p_projects", data.projects);
    setText("p_technical", data.technical);
    setText("p_soft", data.soft);
    setText("p_certifications", data.certifications);
    setText("p_achievements", data.achievements);
    setText("p_languages", data.languages);
    setText("p_activities", data.activities);

    const profiles = [
        data.linkedin ? "LinkedIn: " + data.linkedin : "",
        data.portfolio ? "Portfolio/GitHub: " + data.portfolio : ""
    ].filter(Boolean).join("\n");

    setText("p_profiles", profiles);

}

form.addEventListener("input", showPreview);

document.getElementById("previewButton")
    .addEventListener("click", showPreview);


// Save or Update Resume in MySQL
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    showPreview();

    const message = document.getElementById("message");

    const data = {};

    fields.forEach(field => {
        data[field] = document.getElementById(field).value.trim();
    });
    const validationError = validateResume(data);

if (validationError) {
    alert(validationError);
    message.textContent = "⚠ " + validationError;
    message.style.color = "red";
    return;
}

message.style.color = "green";

    const resumeData = {};

    resumeData.template = templateSelect.value;

    fields.forEach(field => {
        if (!["full_name", "email", "phone"].includes(field)) {
            resumeData[field] = data[field];
        }
    });

    const resume = {
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        resume_data: resumeData
    };

    // Choose POST for new resume and PUT for editing
    const url = editingResumeId
        ? `/api/resumes/${editingResumeId}`
        : "/api/resumes";

    const method = editingResumeId ? "PUT" : "POST";

    message.textContent = editingResumeId
        ? "Updating your resume..."
        : "Saving your resume...";

    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(resume)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed");
        }

        message.textContent = "✓ " + result.message;

        // Exit editing mode
        editingResumeId = null;

        // Refresh saved resumes
        loadResumes();

    } catch (error) {

        message.textContent = "Error: " + error.message;

    }

});



// Display saved resumes with Edit and Delete buttons
async function loadResumes() {

    const container = document.getElementById("savedResumes");

    container.textContent = "Loading saved resumes...";

    try {

        const response = await fetch("/api/resumes");

        if (!response.ok) {
            throw new Error("Unable to load resumes");
        }

        const resumes = await response.json();
        document.getElementById("totalResumes").textContent =
    resumes.length;

        container.replaceChildren();

        if (resumes.length === 0) {
            container.textContent = "No saved resumes found.";
            return;
        }

        resumes.forEach(resume => {

            const item = document.createElement("div");

            item.className = "resume-item";

            const name = document.createElement("h3");
            name.textContent = resume.full_name;

            const email = document.createElement("p");
            email.textContent = resume.email;

            const phone = document.createElement("p");
            phone.textContent = resume.phone;

            // Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-btn";

            editButton.addEventListener("click", function() {
                editResume(resume.id);
            });

            // Delete button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function() {
                deleteResume(resume.id);
            });

            item.append(
                name,
                email,
                phone,
                editButton,
                deleteButton
            );

            container.appendChild(item);

        });

    } catch (error) {

        container.textContent = error.message;

    }

}



// Edit existing resume
async function editResume(id) {

    const message = document.getElementById("message");

    try {

        message.textContent = "Loading resume...";

        const response = await fetch(`/api/resumes/${id}`);

        if (!response.ok) {
            throw new Error("Unable to load selected resume");
        }

        const resume = await response.json();

        const resumeData = resume.resume_data;

        // Fill basic details
        document.getElementById("full_name").value =
            resume.full_name || "";

        document.getElementById("email").value =
            resume.email || "";

        document.getElementById("phone").value =
            resume.phone || "";

        // Fill remaining resume details
        fields.forEach(field => {

            if (!["full_name", "email", "phone"].includes(field)) {

                document.getElementById(field).value =
                    resumeData[field] || "";

            }

        });

        // Restore previously selected template
        const selectedTemplate = [
            "classic",
            "modern",
            "minimal",
            "professional"
        ];

        templateSelect.value =
            selectedTemplate.includes(resumeData.template)
                ? resumeData.template
                : "classic";

        resumePaper.classList.remove(
            "classic",
            "modern",
            "minimal",
            "professional"
        );

        resumePaper.classList.add(templateSelect.value);

        // Remember which resume is being edited
        editingResumeId = id;

        // Update preview
        showPreview();

        message.textContent =
            "Resume loaded! Make your changes and click Save Resume to update.";

        // Scroll to form
        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        message.textContent = "Error: " + error.message;

    }

}


document.getElementById("loadResumes")
    .addEventListener("click", loadResumes);

// Show initial preview
showPreview();
// Resume template selection

const templateSelect = document.getElementById("templateSelect");

const resumePaper = document.getElementById("preview");

templateSelect.addEventListener("change", function() {

    resumePaper.classList.remove(
        "classic",
        "modern",
        "minimal",
        "professional"
    );

    resumePaper.classList.add(this.value);

});

// Default template
resumePaper.classList.add("classic");

// EDIT EXISTING RESUME


// DELETE EXISTING RESUME
async function deleteResume(id) {

    const confirmed = window.confirm(
        "Are you sure you want to delete this resume?"
    );

    if (!confirmed) return;

    const message = document.getElementById("message");

    try {
        message.textContent = "Deleting resume...";

        const response = await fetch(`/api/resumes/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        if (String(editingResumeId) === String(id)) {
            editingResumeId = null;
        }

        message.textContent = "Resume deleted successfully!";

        await loadResumes();

    } catch (error) {
        message.textContent = "Error deleting resume: " + error.message;
    }
}

