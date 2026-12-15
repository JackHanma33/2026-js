var API_URL = "http://localhost:5000";

var registerPanel = document.getElementById("register-form");
var loginPanel = document.getElementById("login-form");
var userPanel = document.getElementById("user-form");

var registerForm = document.getElementById("register");
var loginForm = document.getElementById("login");
var registerError = document.getElementById("register-error");
var loginError = document.getElementById("login-error");
var greeting = document.getElementById("greeting");
var logoutButton = document.getElementById("logout");

var toLogin = document.getElementById("to-login");
var toRegister = document.getElementById("to-register");

function showPanel(panel) {
  registerPanel.hidden = true;
  loginPanel.hidden = true;
  userPanel.hidden = true;
  panel.hidden = false;
}

function hideErrors() {
  registerError.hidden = true;
  loginError.hidden = true;
}

function showUser(userName) {
  greeting.textContent = "Привет " + userName;
  showPanel(userPanel);
}

function checkCurrentUser() {
  var token = localStorage.getItem("token");

  if (!token) {
    showPanel(registerPanel);
    return;
  }

  fetch(API_URL + "/user/current", {
    headers: {
      Authentication: "Bearer: " + token
    }
  })
    .then(function (res) {
      if (!res.ok) {
        throw new Error("no user");
      }
      return res.json();
    })
    .then(function (data) {
      showUser(data.user);
    })
    .catch(function () {
      localStorage.removeItem("token");
      showPanel(registerPanel);
    });
}

toLogin.addEventListener("click", function (e) {
  e.preventDefault();
  hideErrors();
  showPanel(loginPanel);
});

toRegister.addEventListener("click", function (e) {
  e.preventDefault();
  hideErrors();
  showPanel(registerPanel);
});

registerForm.addEventListener("submit", function (e) {
  e.preventDefault();
  hideErrors();

  var formData = new FormData(registerForm);
  var body = {
    user: formData.get("user"),
    password: formData.get("password")
  };

  fetch(API_URL + "/user/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  })
    .then(function (res) {
      if (!res.ok) {
        throw new Error("fail");
      }
      registerForm.reset();
      showPanel(loginPanel);
    })
    .catch(function () {
      registerError.textContent = "Регистрация не удалась";
      registerError.hidden = false;
    });
});

loginForm.addEventListener("submit", function (e) {
  e.preventDefault();
  hideErrors();

  var formData = new FormData(loginForm);
  var body = {
    user: formData.get("user"),
    password: formData.get("password")
  };

  fetch(API_URL + "/user/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  })
    .then(function (res) {
      if (!res.ok) {
        throw new Error("fail");
      }
      return res.json();
    })
    .then(function (data) {
      localStorage.setItem("token", data.token);
      loginForm.reset();
      showUser(data.user);
    })
    .catch(function () {
      loginError.textContent = "Неверный логин или пароль";
      loginError.hidden = false;
    });
});

logoutButton.addEventListener("click", function () {
  var token = localStorage.getItem("token");

  fetch(API_URL + "/user/logout", {
    method: "POST",
    headers: {
      Authentication: "Bearer: " + token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({})
  })
    .then(function () {
      localStorage.removeItem("token");
      showPanel(registerPanel);
    })
    .catch(function () {
      localStorage.removeItem("token");
      showPanel(registerPanel);
    });
});

checkCurrentUser();
