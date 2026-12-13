var API_URL = "http://localhost:5000";

var addForm = document.getElementById("add-form");
var titleInput = document.getElementById("title-input");
var taskList = document.getElementById("task-list");
var statusEl = document.getElementById("status");
var taskTemplate = document.getElementById("task-template");

function showStatus(text) {
  statusEl.hidden = false;
  statusEl.textContent = text;
}

function hideStatus() {
  statusEl.hidden = true;
}

function renderTask(task) {
  var node = taskTemplate.content.cloneNode(true);
  var li = node.querySelector(".task");
  var checkbox = node.querySelector(".task-check");
  var title = node.querySelector(".task-title");
  var deleteBtn = node.querySelector(".task-delete");

  li.setAttribute("data-id", task.id);
  title.textContent = task.title;
  checkbox.checked = task.done;

  if (task.done) {
    li.classList.add("done");
  }

  checkbox.addEventListener("change", function () {
    var body = {
      title: task.title,
      done: checkbox.checked
    };

    fetch(API_URL + "/task/" + task.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    })
      .then(function (res) {
        if (!res.ok) {
          throw new Error("Не удалось обновить");
        }
        if (checkbox.checked) {
          li.classList.add("done");
        } else {
          li.classList.remove("done");
        }
        hideStatus();
      })
      .catch(function (err) {
        checkbox.checked = !checkbox.checked;
        showStatus(err.message);
      });
  });

  deleteBtn.addEventListener("click", function () {
    fetch(API_URL + "/task/" + task.id, {
      method: "DELETE"
    })
      .then(function (res) {
        if (!res.ok) {
          throw new Error("Не удалось удалить");
        }
        li.remove();
        hideStatus();
      })
      .catch(function (err) {
        showStatus(err.message);
      });
  });

  return node;
}

function loadTasks() {
  fetch(API_URL + "/task")
    .then(function (res) {
      if (!res.ok) {
        throw new Error("Не удалось загрузить задачи");
      }
      return res.json();
    })
    .then(function (tasks) {
      taskList.innerHTML = "";
      var i;
      for (i = 0; i < tasks.length; i++) {
        taskList.appendChild(renderTask(tasks[i]));
      }
      hideStatus();
    })
    .catch(function (err) {
      showStatus(err.message);
    });
}

addForm.addEventListener("submit", function (e) {
  e.preventDefault();

  var title = titleInput.value.trim();
  if (title === "") {
    return;
  }

  fetch(API_URL + "/task", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title })
  })
    .then(function (res) {
      if (!res.ok) {
        throw new Error("Не удалось добавить задачу");
      }
      return res.json();
    })
    .then(function (task) {
      taskList.appendChild(renderTask(task));
      titleInput.value = "";
      hideStatus();
    })
    .catch(function (err) {
      showStatus(err.message);
    });
});

loadTasks();
