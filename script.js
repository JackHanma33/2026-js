// 2026 - js
// 01/

var DIGITS = {
  0: [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  1: [[0,1],[1,1],[2,1],[3,1],[4,1]],
  2: [[0,0],[0,1],[0,2],[1,2],[2,0],[2,1],[2,2],[3,0],[4,0],[4,1],[4,2]],
  3: [[0,0],[0,1],[0,2],[1,2],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]],
  4: [[0,0],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,2],[4,2]],
  5: [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]],
  6: [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  7: [[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[4,2]],
  8: [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  9: [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]]
};

function createDigit(digit) {
  var cells = DIGITS[digit];
  var html = "<table>";
  var row, col, k, marked;

  for (row = 0; row < 5; row++) {
    html = html + "<tr>";
    for (col = 0; col < 3; col++) {
      marked = false;
      for (k = 0; k < cells.length; k++) {
        if (cells[k][0] == row && cells[k][1] == col) {
          marked = true;
        }
      }
      if (marked) {
        html = html + '<td class="marked"></td>';
      } else {
        html = html + "<td></td>";
      }
    }
    html = html + "</tr>";
  }
  html = html + "</table>";

  var wrap = document.createElement("div");
  wrap.innerHTML = html;
  return wrap.firstChild;
}

function showClock(box, h, m) {
  box.innerHTML = "";

  var d1 = Math.floor(h / 10);
  var d2 = h % 10;
  var d3 = Math.floor(m / 10);
  var d4 = m % 10;

  box.appendChild(createDigit(d1));
  box.appendChild(createDigit(d2));

  var colon = document.createElement("span");
  colon.className = "colon";
  colon.textContent = ":";
  box.appendChild(colon);

  box.appendChild(createDigit(d3));
  box.appendChild(createDigit(d4));
}

function getHourMinute(zone) {
  var now = new Date();
  var h, m;

  if (!zone) {
    h = now.getHours();
    m = now.getMinutes();
    return [h, m];
  }

  var str = now.toLocaleTimeString("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  // str = "14:05"
  var parts = str.split(":");
  h = parseInt(parts[0], 10);
  m = parseInt(parts[1], 10);
  return [h, m];
}

var clocks = [];

function updateLocal() {
  var t = getHourMinute(null);
  showClock(document.getElementById("local-clock"), t[0], t[1]);
}

function drawList() {
  var root = document.getElementById("clocks");
  root.innerHTML = "";

  var i, item, block, label, clockBox, btn, t;

  for (i = 0; i < clocks.length; i++) {
    item = clocks[i];

    block = document.createElement("div");
    block.className = "item";

    label = document.createElement("div");
    label.className = "label";
    label.textContent = item.zone;

    clockBox = document.createElement("div");
    clockBox.className = "clock";
    clockBox.id = "clock-" + item.id;

    btn = document.createElement("button");
    btn.textContent = "remove";
    btn.setAttribute("data-id", item.id);
    btn.onclick = function () {
      var id = this.getAttribute("data-id");
      var next = [];
      var j;
      for (j = 0; j < clocks.length; j++) {
        if (clocks[j].id != id) {
          next.push(clocks[j]);
        }
      }
      clocks = next;
      drawList();
    };

    t = getHourMinute(item.zone);
    showClock(clockBox, t[0], t[1]);

    block.appendChild(label);
    block.appendChild(clockBox);
    block.appendChild(btn);
    root.appendChild(block);
  }
}

function updateList() {
  var i, item, box, t;
  for (i = 0; i < clocks.length; i++) {
    item = clocks[i];
    box = document.getElementById("clock-" + item.id);
    if (!box) continue;
    t = getHourMinute(item.zone);
    showClock(box, t[0], t[1]);
  }
}

document.getElementById("add-btn").onclick = function () {
  var select = document.getElementById("tz-select");
  var zone = select.value;
  if (!zone) return;

  clocks.push({
    id: String(Date.now()),
    zone: zone
  });

  select.selectedIndex = 0;
  drawList();
};

function tick() {
  updateLocal();
  updateList();
}

tick();
setInterval(tick, 1000);
