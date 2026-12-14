// Authentication Guard

const adminAuth = sessionStorage.getItem("adminAuth");

if (!adminAuth) {

  window.location.replace("../index.html");

} else {

  // Optional: Validate credentials with backend
  // before allowing admin access.

}

const cardBox = document.querySelector(".box");

let menuElements = document.querySelectorAll("nav ul li");

menuElements.forEach(element => {
  element.addEventListener('click', () => {
    menuElements.forEach(element => element.classList.remove("buttonActive"));
    element.classList.add("buttonActive");
  })
})

const navLinks = document.querySelectorAll("[data-section]");
const sections = document.querySelectorAll(".content-section");

navLinks.forEach(link => {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    const sectionId = this.dataset.section;

    // Hide every section
    sections.forEach(section => {
      section.classList.remove("active");
    });

    // Show only clicked section
    document.getElementById(sectionId).classList.add("active");
  });
});

let body = document.body;
let main = document.querySelector("main");
let projType = document.getElementById("projType");
let projImg = document.getElementById('projImg');
let linkBox = document.querySelector('.linkBox');
let apkBox = document.querySelector('.apkBox');

let DemoLink = document.getElementById('Demolink');
let apk = document.getElementById('apk');


let projectType = 'WEB'

projType.addEventListener('change', (event) => {

  projectType = event.target.value;

  document.querySelectorAll(".btnInfo li")
    .forEach(btn => btn.classList.add('hide'));

  console.log(projectType)
  if (projectType === "WEB") {
    linkBox.classList.remove('hide');
  }
  else if (projectType === "ANDROID") {
    apkBox.classList.remove('hide')
  }

})


projImg.addEventListener('change', function (event) {
  const file = event.target.files[0]; // Get the selected file
  if (file) {
    imgBox = document.querySelector(".thumbnail")
    imgBox.src = URL.createObjectURL(file);
    imgBox.style.display = 'block'
  }
})

let projForm = document.querySelector('.addProj form');
let certForm = document.querySelector(".addCert form");
let skillForm = document.querySelector(".addSkill form");


projForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();


  formData.append("title", title.value);
  formData.append("thumbnail", projImg.files[0]);
  formData.append("description", desc.value);
  formData.append("repoLink", repoLink.value);
  formData.append("projectType", projectType);


  if (projectType === "WEB") {
    formData.append("liveLink", DemoLink.value);
  } else if (projectType === "ANDROID") {
    console.log("It is Android")
    formData.append("apkDownloadLink", apk.value);
  }

  const obj = Object.fromEntries(formData.entries());

  console.log(obj);
  const isValid = verifyData(Object.fromEntries(formData));
  if (isValid) sendData(formData, "projects");
  else alert("Fill all fields correctly & completely.")

});

certForm.addEventListener("submit", async (e) => {
  e.preventDefault()
  const formData = new FormData();

  let certName = document.getElementById("name");
  let certPdf = document.getElementById("certPDF");
  let displayOrder = document.getElementById("displayOrder");

  if (displayOrder.value === "" || displayOrder < 1) {
    console.log("Yess")
    alert("Value cannot be less than 1");
    return
  }
  formData.append("certName", certName.value)
  formData.append("certPdf", certPdf.files[0])
  formData.append("displayOrder", displayOrder.value)

  sendData(formData, "certs/uploads");

})

skillForm.addEventListener("submit", async (e) => {
  e.preventDefault()
  const formData = new FormData();

  let skillName = document.getElementById("skillName").value;
  let skillIconUrl = document.getElementById("skillImg").value;

  formData.append("skillName", skillName);
  formData.append("skillIconUrl", skillIconUrl);

  sendData(formData, "skills");
  image_url = "";
})

function verifyData(data) {
  let title = data['title'];
  let img = data['thumbnail'];
  let desc = data['description'];
  let gitLink = data['repoLink'];
  let projectType = data['projectType'];

  if (title.length === 0 ||
    img.size === 0 ||
    desc.length === 0 ||
    gitLink.length === 0 ||
    projectType.length === 0 ||
    (projectType === "WEB" && data['liveLink'].length === 0) ||
    (projectType === "ANDROID" && data['apkDownloadLink'].length === 0)

  ) return false;

  return true;
}

let loaderBox = document.querySelector(".loaderBox");


function sendData(formData, formType) {

  loaderBox.classList.remove('hide');
  main.style.opacity = .2;
  body.classList.add('no-scroll');

  const adminAuth = sessionStorage.getItem("adminAuth");

  const isSkillData = formType === "skills";

  const headers = {
    "Authorization": `Basic ${adminAuth}`
  };

  let requestBody;

  if (isSkillData) {

    headers["Content-Type"] = "application/json";

    requestBody = JSON.stringify(Object.fromEntries(formData));

  } else {

    requestBody = formData;

  }

  fetch(`${API}/${formType}`, {
    method: 'POST',
    headers: headers,
    body: requestBody
  })
    .then(async res => {

      if (!res.ok) {
        throw new Error(await res.text());
      }

      return res.text();

    })
    .then(message => {

      alert(message);

      document.querySelectorAll('form').forEach(form => form.reset());

    })
    .catch(error => {

      console.error("Error in adding resource: ", error);

    })
    .finally(() => {

      main.style.opacity = 1;
      loaderBox.classList.add('hide');
      body.classList.remove('no-scroll');

    });
}


const skillImg = document.getElementById("skillImg");
const skillPreview = document.getElementById("skillPreview");

skillImg.addEventListener("change", () => {
  let image_url = skillImg.value
  if (image_url !== "") {
    console.log(image_url)
    skillPreview.src = image_url;
    skillPreview.style.display = "block";
  } else {
    skillPreview.src = "";
    skillPreview.style.display = "none";
  }
});




//  Logout Functionalities
const logoutBtn =
  document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {

  sessionStorage.removeItem("adminAuth");

  window.location.replace("../../../index.html");

});