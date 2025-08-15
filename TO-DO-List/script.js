document.addEventListener("DOMContentLoaded", () => {
  // Wallpaper logic
  const wallpapers = [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=80",
  ];
  let wallpaperIndex = 0;
  const wallpaperDiv = document.getElementById("wallpaper");
  function setWallpaper(i) {
    wallpaperDiv.style.backgroundImage = `url("${wallpapers[i]}")`;
  }
  setWallpaper(wallpaperIndex);

  document.getElementById("wallpaperBtn").onclick = () => {
    wallpaperIndex = (wallpaperIndex+1)%wallpapers.length;
    setWallpaper(wallpaperIndex);
  };

  // Glass/dark theme toggle
  const toggleTheme = document.getElementById("toggleTheme");
  toggleTheme.onclick = () => {
    document.body.classList.toggle("dark");
    toggleTheme.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  };

  // Animated date
  function updateDate() {
    const now = new Date();
    document.getElementById("currentDate").textContent = now.toLocaleDateString(undefined, {
      weekday:"long", year:"numeric", month:"long", day:"numeric"
    });
  }
  updateDate();

  // TASKS
  let tasks = JSON.parse(localStorage.getItem("tasks")||"[]");

  // Add task with parser
  document.getElementById("addTaskBtn").onclick = () => {
    let val = document.getElementById("taskInput").value.trim();
    if(!val) return;
    // Simple parser: "Call Mom tomorrow at 5pm"
    let priority = val.match(/(!|priority\s*[:\-]?\s*high)/i) ? "High" :
                   val.match(/(priority\s*[:\-]?\s*medium)/i) ? "Medium" :
                   val.match(/(priority\s*[:\-]?\s*low)/i) ? "Low" : "Normal";
    let labels = [];
    val.replace(/#(\w+)/g, (m,tag) => {labels.push(tag);return "";});

    let dateMatch = val.match(/today|tomorrow|\d{1,2}\/\d{1,2}(\/\d{2,4})?/i);
    let date = null;
    if(dateMatch) {
      if(/tomorrow/i.test(dateMatch[0])) date = new Date(Date.now()+86400000);
      else if(/today/i.test(dateMatch)) date = new Date();
      else { // parse MM/DD or MM/DD/YYYY
        let parts = dateMatch.split("/");
        date = new Date(parts[1]||new Date().getFullYear(), parts-1, parts[2]);
      }
    }
    // Remove detected keywords from task text if present
    let cleanText = val.replace(/(!|priority\s*[:\-]?\s*\w+|#\w+|today|tomorrow|\d{1,2}\/\d{1,2}(\/\d{2,4})?)/gi,"").trim();
    if(!cleanText) cleanText = val;

    let task = {
      text: cleanText,
      labels: labels,
      date: date?date.toLocaleDateString():null,
      priority: priority,
      done: false,
      created: Date.now()
    };
    tasks.unshift(task);
    document.getElementById("taskInput").value="";
    saveTasks();
    renderTasks();
  };

  function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  function renderTasks() {
    const taskList = document.getElementById("taskList");
    taskList.innerHTML = "";
    let doneCount = 0;
    tasks.forEach((task, i) => {
      const li = document.createElement("li");
      if(task.done) li.classList.add("done");
      li.innerHTML = `
        <div class="task-main">
          <span class="task-title${task.done?" done-title":""}">${task.text}</span>
          <div class="task-actions">
            <button title="Toggle Done">✔</button>
            <button title="Edit">✎</button>
            <button title="Delete">✖</button>
          </div>
        </div>
        <div class="task-labels">
          ${task.labels.map(lab=>`<span class="task-label">#${lab}</span>`).join("")}
          <span class="task-priority">${task.priority}</span>
          ${task.date?`<span class="task-date">${task.date}</span>`:""}
        </div>
      `;
      li.querySelector(".task-title").onclick = () => {
        task.done = !task.done;
        saveTasks(); renderTasks();
      };
      li.querySelector(".task-actions button[title='Delete']").onclick = () => {
        tasks.splice(i,1);
        saveTasks(); renderTasks();
      };
      // (Edit button can open inline editor, omitted here for brevity)
      li.querySelector(".task-actions button[title='Toggle Done']").onclick = () => {
        task.done = !task.done;
        saveTasks(); renderTasks();
      };
      taskList.append(li);
      if(task.done) doneCount++;
    });
    document.getElementById("stats").textContent = `${tasks.length} tasks, ${doneCount} done`;
    const celeb = document.getElementById("celebration");
    if(tasks.length>0&&doneCount===tasks.length) {
      celeb.textContent = "🎉 All tasks complete!";
      celeb.style.display = "block";
    } else {
      celeb.style.display = "none";
    }
  }
  renderTasks();
});
