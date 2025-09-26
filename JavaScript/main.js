
// Open user-input-box elmet
let btnStarted = document.querySelector(".btn-started");
let userInput = document.querySelector(".user-input-box");
window.stepButtons = document.querySelectorAll(".user-input-box .box button");
let userNameInput = document.querySelector(
  'input[placeholder="Enter your name"]'
);

btnStarted.addEventListener("click", () => {
  userInput.style.display = "block";
});

// console.log(userName);
stepButtons.forEach((button) => {
  button.addEventListener("click", () => {
    let usernameValue;

    if (button.classList.contains("next")) {
      usernameValue = userNameInput.value;
      if (usernameValue == " " || usernameValue == "") {
        usernameValue = "Unkown";
      }
    } else {
      usernameValue = "Unkown";
    }

    localStorage.setItem("username", usernameValue);
    window.open("change.html", "_self");
  });
});
