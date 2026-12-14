let body = document.body;
let main = document.querySelector("section");
let projImg = document.getElementById('projImg');
let projType = document.getElementById("projType");
let linkBox = document.querySelector('.linkBox');
let apkBox = document.querySelector('.apkBox');
let DemoLink = document.getElementById('DemoLink');
let apk = document.getElementById('apk');

let projectId = null

projType.addEventListener('change', (event) => changeProjType(event.target.value));
projImg.addEventListener('change', (event) => changeImage(event.target.files[0]));

const preview = document.querySelector(".thumbnail")


let projForm = document.querySelector('.updateProj form');

projForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData();


    formData.append("title", title.value);
    formData.append("description", desc.value);
    formData.append("repoLink", repoLink.value);
    formData.append("projectType", projType.value);

    if (projImg.files[0]) {
        formData.append("thumbnail", projImg.files[0]);
    }

    if (projType.value === "WEB") {
        formData.append("liveLink", DemoLink.value);
    } else if (projType.value === "ANDROID") {
        formData.append("apkDownloadLink", apk.value);
    }

    const obj = Object.fromEntries(formData.entries());

   sendData(formData);
});

function sendData(formData) {

    const adminAuth = sessionStorage.getItem('adminAuth');

    fetch(`${API}/projects/${projectId}`, {
        method: 'PUT',
        headers: {
            "Authorization": `Basic ${adminAuth}`
        },
        body: formData,
    })
        .then(res => {
            if (!res.ok) {
                throw new Error("Error: ", res.text());
            }
            return res.text();
        })
        .then(message => {
            alert(message);
            document.querySelector('form').reset();
            changeImage('')
            preview.style.display = 'none'
           window.location.replace('project.html');
        })
        .catch(error => {
            console.error("Error in updating project: ", error);
        })
        ;
}

function changeProjType(projectType) {
    document.querySelectorAll(".btnInfo li")
        .forEach(btn => btn.classList.add('hide'));

    if (projectType === "WEB") {
        linkBox.classList.remove('hide');
    }
    else if (projectType === "ANDROID") {
        apkBox.classList.remove('hide')
    }
}

function changeImage(image) {

    if (image instanceof File || image instanceof Blob) {
        preview.src = URL.createObjectURL(image);
    } else {
        preview.src = image; // URL string or backend endpoint
    }
    preview.style.display = 'block'
}

async function getData() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    projectId = id;

    const res = await fetch(`${API}/projects/${id}`);
    return res.json()
}

async function loadProject() {
    const projectData = await getData();

    title.value = projectData.title
    desc.value = projectData.description
    repoLink.value = projectData.repoLink
    projType.value = projectData.projectType

    if (projType.value === "WEB") DemoLink.value = projectData.liveLink;
    else if (projType.value === "ANDROID") apk.value = projectData.apkDownloadLink
    // apk.value = projectData.apkDownloadLink
    changeProjType(projType.value)

    const imageResponse = await fetch(`${API}/projects/${projectId}/images`);
    const imageBlob = await imageResponse.blob();

    changeImage(imageBlob);
}

loadProject();
