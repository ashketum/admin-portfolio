let certForm = document.querySelector(".updateCert form");
let id = document.getElementById("id");
let certName = document.getElementById("name");
let certPdf = document.getElementById("certPDF");
let displayOrder = document.getElementById("displayOrder");
let loaderBox = document.querySelector(".loaderBox");
let body = document.body;
let main = document.querySelector("main");

let certId = null

certForm.addEventListener("submit", async (e) => {
    e.preventDefault()
    const formData = new FormData();


    if (displayOrder.value === "" || displayOrder < 1) {
        alert("Value cannot be less than 1");
        return
    }
    formData.append("certId", id.value)
    formData.append("certName", certName.value)
    formData.append("displayOrder", displayOrder.value)

    if (certPdf.files.length > 0) {
        formData.append("certPdf", certPdf.files[0]);
    }

    sendData(formData, certId);

})

function sendData(formData, certId) {
    loaderBox.classList.remove('hide');
    main.style.opacity = .2;
    body.classList.add('no-scroll');

    const adminAuth = sessionStorage.getItem('adminAuth');

    fetch(`${API}/certs/${certId}`, {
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
            certForm.reset();
            window.location.replace(document.referrer);
        })
        .catch(error => {
            console.error("Error in updating project: ", error);
        })
        .finally(() => {
            main.style.opacity = 1;
            loaderBox.classList.add('hide')
            body.classList.remove('no-scroll');

        });
}

async function getData() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    certId = id;

    const res = await fetch(`${API}/certs/${id}`);
    return res.json()
}

async function loadCert() {
    const certData = await getData();

    id.value = certData.certId;
    certName.value = certData.certName;
    displayOrder.value = certData.displayOrder;
}

loadCert();
