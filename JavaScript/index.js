function handlebars() { 
  const bars = document.querySelector(".bars");
const barsIcon = document.querySelector(".bars i");
const links = document.querySelector(".links");
let logo = document.querySelector(".logo");

logo.onclick = () => {
  window.location.reload();
};


bars.addEventListener("click", function () {
  if (barsIcon.classList.contains("fa-bars")) {
    barsIcon.classList.replace("fa-bars", "fa-xmark");
  } else {
    barsIcon.classList.replace("fa-xmark", "fa-bars");
  }
  bars.classList.toggle("white");
  links.classList.toggle("right-0");
});
}

handlebars();


