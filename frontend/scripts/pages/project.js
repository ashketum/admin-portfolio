const API_BASE_URL = API;

const API_URL = API_BASE_URL + "/projects";

// ================= GLOBAL VARIABLES =================

let projects = [];

let selectedProjectId = null;

let currentCategory = "ALL";

// ================= LOADER =================

function showLoader() {
    document.getElementById("loader").style.display = "flex";
}

function hideLoader() {
    document.getElementById("loader").style.display = "none";
}

// ================= FETCH PROJECTS =================

async function fetchProjects() {
    showLoader();

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch projects: " + response.status);
        }

        const data = await response.json();

        // Supports both a plain array and Spring Page response.

        projects = Array.isArray(data) ? data : data.content || [];

        renderProjects();
    } catch (error) {
        console.error("Project fetching failed:", error);

        document.getElementById("projectList").innerHTML = `
                <div class="error-message">
                    <h2>Unable to load projects</h2>
                    <p>${escapeHTML(error.message)}</p>
                    <br>
                    <button class="edit-btn" onclick="fetchProjects()">
                        Retry
                    </button>
                </div>
            `;
    } finally {
        hideLoader();
    }
}

// ================= THUMBNAIL URL =================

function getThumbnail(project) {
    const projectId = project.id;

    if (projectId) {
        return API_BASE_URL + "/projects/" + projectId + "/images";
    }

    return null;
}

// ================= RENDER PROJECTS =================

function renderProjects() {
    const projectList = document.getElementById("projectList");

    projectList.innerHTML = "";

    const filteredProjects =
        currentCategory === "ALL"
            ? projects
            : projects.filter(
                (project) =>
                    String(project.projectType || "").toUpperCase() ===
                    currentCategory,
            );

    document.getElementById("projectCount").textContent =
        filteredProjects.length;

    document.getElementById("emptyState").style.display =
        filteredProjects.length === 0 ? "block" : "none";

    filteredProjects.forEach((project) => {
        const card = document.createElement("div");

        card.className = "project-card";

        const thumbnailURL = getThumbnail(project);
        card.innerHTML = `

                <div class="project-content">

                    <div class="project-top">

                        <div class="card-header">

                            <h2 class="project-title">
                                ${escapeHTML(project.title)}
                            </h2>

                            <span class="project-type">
                                ${escapeHTML(project.projectType)}
                            </span>

                        </div>


                        <div class="description-wrapper">

                            <p class="description"
                               title="${escapeHTML(project.description)}">

                                ${escapeHTML(project.description)}

                            </p>

                        </div>

                    </div>


                    <div class="card-footer">

                        <div class="links">

                            ${project.repoLink
                ? `
                                <a href="${safeURL(project.repoLink)}"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   class="link-btn github-btn">
                                    GitHub   <i class="fa-brands fa-github"></i>
                                </a>
                            `
                : ""
            }


                            ${project.liveLink
                ? `
                                <a href="${safeURL(project.liveLink)}"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   class="link-btn live-btn">
                                    Live Demo  <i class="fa-solid fa-arrow-up-right-from-square"></i>
                                </a>
                            `
                : ""
            }


                            ${project.apkDownloadLink
                ? `
                                <a href="${safeURL(project.apkDownloadLink)}"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   class="link-btn apk-btn">
                                    Download APK <i class="fa-solid fa-download"></i>
                                </a>
                            `
                : ""
            }

                        </div>


                        <div class="actions">

                            <button class="edit-btn"
                                    onclick="editProject(${project.id})">

                             <i class="fa-solid fa-pen-to-square"></i> Edit
                            
                             </button>

                            <button class="delete-btn"
                                    onclick="openDeleteModal(${Number(project.id)})">

                                 <i class="fa fa-trash" aria-hidden="true"></i> Delete

                            </button>

                        </div>

                    </div>

                </div>


                <div class="thumbnail-container">

                    ${thumbnailURL
                ? `

                        <img src="${safeURL(thumbnailURL)}"
                             class="thumbnail"
                             alt="${escapeHTML(project.title)} thumbnail"
                             onerror="this.outerHTML='<p class=no-thumbnail>Thumbnail unavailable</p>'">

                    `
                : `

                        <p class="no-thumbnail">
                            No Thumbnail
                        </p>

                    `
            }

                </div>

            `;

        projectList.appendChild(card);
    });
}

// ================= FILTER FUNCTIONALITY =================

document.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", function () {
        document
            .querySelectorAll(".filter-btn")
            .forEach((btn) => btn.classList.remove("active"));

        this.classList.add("active");

        currentCategory = this.dataset.category;

        renderProjects();
    });
});

// ================= HTML ESCAPING =================

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        (char) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[char],
    );
}

function safeURL(value) {
    try {
        const url = new URL(value, window.location.origin);

        if (url.protocol === "https:" || url.protocol === "http:") {
            return escapeHTML(url.href);
        }
    } catch (error) { }

    return "#";
}

// ================= EDIT PROJECT =================

window.editProject = function (id) {
    window.location.href = `update-project.html?id=${id}`;
};

// ================= DELETE PROJECT =================
const confirmProjectName = document.getElementById("confirmProjectName")
let expectedName = null;
window.openDeleteModal = function (id) {
    const project = projects.find((p) => p.id === id);

    if (!project) return;

    selectedProjectId = id;
    expectedName = project.title;

    confirmProjectName.value = "";

    confirmProjectName.placeholder = project.title;

    document.getElementById("confirmDeleteBtn").disabled = true;

    document.getElementById("deleteModal").style.display = "flex";
}


confirmProjectName.addEventListener("input", function () {

    const enteredName = this.value.trim();

    document.getElementById("confirmDeleteBtn").disabled =
        enteredName.toLowerCase() !== expectedName.trim().toLowerCase();

});

window.closeDeleteModal = function () {
    document.getElementById("deleteModal").style.display = "none";
}

window.confirmDelete = async function () {

    if (!selectedProjectId) {
        alert("No project selected!");
        return;
    }

    try {

        showLoader();

        const adminAuth = sessionStorage.getItem('adminAuth');

        const response = await fetch(API_URL + "/" + selectedProjectId, {
            method: "DELETE",
            headers: {
                "Authorization": `Basic ${adminAuth}`
            }
        }
        );

        if (!response.ok) {
            throw new Error(
                "Project deletion failed: " + response.status
            );
        }

        closeDeleteModal();

        selectedProjectId = null;

        await fetchProjects();

        alert("Project deleted successfully!");

    } catch (error) {

        console.error("Deletion error:", error);
        alert(error.message);

    } finally {

        hideLoader();

    }
};
// ================= INITIALIZE =================

fetchProjects();
