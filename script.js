/* =========================================================
   AquaPure - main script

   How this file works:
   1. Some settings and a list of Arabic words (for the Arabic page)
   2. Preset sample data
   3. What happens when the page loads (buttons and forms)
   4. verifyWater()  -> checks the numbers and draws the report
   5. updateHistoryTable() -> draws the table at the bottom
   6. Counseling booking form and popup
   ========================================================= */


/* ---------------------------------------------------------
   1. Settings
   --------------------------------------------------------- */

// True only on the Arabic page (index-ar.html has lang="ar")
var isArabic = document.documentElement.lang === "ar";

// Arabic words used inside the report and the popup.
// The English text is the key, the Arabic text is the value.
var arabicText = {
  // report text
  "Analysis Result": "نتيجة التحليل",
  "Source:": "المصدر:",
  "Reported:": "تاريخ التقرير:",
  "Score": "النتيجة",
  "Download PDF Report": "تحميل تقرير PDF",
  "Print Result": "طباعة النتيجة",
  "Recommended Treatment": "العلاج الموصى به",
  "Recommended Actions:": "الإجراءات الموصى بها:",
  "Flagged Issues": "المشكلات المرصودة",
  "No treatment required — all measured parameters are within safe limits.":
    "لا حاجة إلى معالجة — جميع المعايير المقاسة ضمن الحدود الآمنة.",
  "Normal 15-25°C": "الطبيعي 15-25°C",

  // parameter names
  "pH Level": "الأس الهيدروجيني",
  "TDS Value": "المواد الصلبة الذائبة",
  "Turbidity": "العكارة",
  "Chlorine": "الكلور",
  "Iron": "الحديد",
  "Hardness": "العسر",
  "Temperature": "درجة الحرارة",

  // water sources
  "Drinking / Municipal Tap": "مياه الشرب / الصنبور البلدي",
  "Aquarium / Fish Tank": "حوض أسماك / كائنات مائية",
  "Groundwater / Well": "مياه جوفية / بئر",
  "Bottled Water": "مياه معبأة",
  "Pond / Lake Sample": "عينة بركة / بحيرة",

  // verdicts and parameter states
  "Safe to Drink": "آمن للشرب",
  "Needs Filtration": "يحتاج إلى ترشيح",
  "Unsafe": "غير آمن",
  "Safe for Aquatic Life": "آمن للكائنات المائية",
  "Unsafe for Aquatic Life": "غير آمن للكائنات المائية",
  "Ideal": "مثالي",
  "Acceptable": "مقبول",
  "Too Acidic": "حمضي جدًا",
  "Too Alkaline": "قلوي جدًا",
  "High Clarity Risk": "عكارة مرتفعة",
  "Elevated Dissolved Solids": "أملاح ذائبة مرتفعة",
  "Toxic for Aquatic Life": "سام للكائنات المائية",
  "Excessive Chlorine": "كلور زائد",
  "High Iron": "حديد مرتفع",
  "Soft": "ناعم",
  "Moderately Hard": "عسر متوسط",
  "Very Hard": "عسر شديد",
  "Normal": "طبيعي",
  "Outside Comfort Range": "خارج النطاق المثالي",

  // problems found
  "pH is dangerously low (acidic water). May cause pipe corrosion or harm fish.":
    "الأس الهيدروجيني منخفض بشكل خطير (مياه حمضية)، وقد يسبب تآكل الأنابيب أو إيذاء الأسماك.",
  "pH is high (alkaline water). Can cause scaling and unpleasant taste.":
    "الأس الهيدروجيني مرتفع (مياه قلوية)، وقد يسبب الترسبات الكلسية وطعمًا غير مستساغ.",
  "High turbidity (>5 NTU). Indicates cloudy water or microbial presence.":
    "عكارة مرتفعة (أكثر من 5 NTU)، ما يشير إلى مياه عكرة أو وجود ميكروبات.",
  "TDS exceeds 500 ppm limit. High mineral contents or potential contamination.":
    "المواد الصلبة الذائبة تتجاوز حد 500 ppm، مع محتوى معدني مرتفع أو احتمال تلوث.",
  "CRITICAL: Aquarium water contains chlorine, which is fatal for fish!":
    "تحذير حرج: ماء الحوض يحتوي على كلور، وهو قاتل للأسماك!",
  "Chlorine exceeds safety limits (max 4.0 mg/L). Strong chemical taste/odor.":
    "الكلور يتجاوز الحدود الآمنة (4.0 mg/L كحد أقصى)، مع طعم ورائحة كيميائية قوية.",
  "High iron detected (>0.3 mg/L). Causes rusty stains, metallic taste and discoloured water.":
    "تم رصد حديد مرتفع (أكثر من 0.3 mg/L)، يسبب بقعًا صدئية وطعمًا معدنيًا وتغير لون المياه.",
  "Hardness exceeds 300 mg/L. Scale buildup in pipes, heaters and appliances.":
    "العسر يتجاوز 300 mg/L، ما يؤدي إلى ترسبات كلسية في الأنابيب والسخانات والأجهزة.",

  // treatments
  "Iron Removal Plant": "محطة إزالة الحديد",
  "Water Softener": "منقّي عسر الماء",
  "Water Softener (Optional)": "منقّي عسر الماء (اختياري)",
  "Reverse Osmosis System": "نظام التناضح العكسي",
  "Sediment Pre-Filter": "مرشح أولي للرواسب",
  "pH Correction Filter": "مرشح تصحيح الأس الهيدروجيني",
  "Activated Carbon Filter": "مرشح كربون نشط",
  "Water Conditioner": "محسّن مياه",
  "High Iron detected → Recommended: Iron Removal Plant (oxidation + filtration).":
    "تم رصد حديد مرتفع ← الموصى به: محطة إزالة الحديد (أكسدة + ترشيح).",
  "High Hardness detected → Recommended: Water Softener (ion exchange).":
    "تم رصد عسر مرتفع ← الموصى به: منقّي عسر الماء (تبادل أيوني).",
  "Moderately hard water → a Water Softener will reduce scale and improve soap lather.":
    "مياه متوسطة العسر ← منقّي عسر الماء يقلل الترسبات ويحسّن رغوة الصابون.",
  "Elevated TDS detected → Recommended: Reverse Osmosis (RO) system.":
    "تم رصد أملاح ذائبة مرتفعة ← الموصى به: نظام تناضح عكسي (RO).",
  "High Turbidity detected → Recommended: 5-micron sediment pre-filter.":
    "تم رصد عكارة مرتفعة ← الموصى به: مرشح أولي للرواسب بدقة 5 ميكرون.",
  "Acidic water detected → Recommended: calcite / alkaline remineralizer filter.":
    "تم رصد مياه حمضية ← الموصى به: مرشح كالسيت / معيد تمعدن قلوي.",
  "Excess Chlorine detected → Recommended: activated carbon dechlorination filter.":
    "تم رصد كلور زائد ← الموصى به: مرشح كربون نشط لإزالة الكلور.",
  "Chlorine present → Recommended: immediate dechlorinator before adding fish.":
    "يوجد كلور ← الموصى به: مزيل كلور فوري قبل إضافة الأسماك.",

  // actions
  "Add an immediate dechlorinator / tap water conditioner before adding fish.":
    "أضف مزيل كلور أو محسّن مياه صنبور فورًا قبل إضافة الأسماك.",
  "Install an iron removal plant and re-test after 48 hours of operation.":
    "ركّب محطة إزالة الحديد وأعد الاختبار بعد 48 ساعة من التشغيل.",
  "Install a water softener to protect pipes, heaters and appliances from scale.":
    "ركّب منقّي عسر الماء لحماية الأنابيب والسخانات والأجهزة من الترسبات.",
  "Use a Reverse Osmosis (RO) filtration system to reduce dissolved solids.":
    "استخدم نظام ترشيح بالتناضح العكسي (RO) لتقليل المواد الصلبة الذائبة.",
  "Use an alkaline remineralizer or calcite filter to raise pH.":
    "استخدم معيد تمعدن قلوي أو مرشح كالسيت لرفع الأس الهيدروجيني.",
  "Install a sediment pre-filter (5 micron) to clarify cloudy water.":
    "ركّب مرشحًا أوليًا للرواسب (5 ميكرون) لتنقية المياه العكرة.",
  "Water quality parameters meet WHO standards! No action required.":
    "جميع معايير جودة المياه مطابقة لمعايير منظمة الصحة العالمية! لا حاجة لأي إجراء.",

  // booking popup
  "Service:": "الخدمة:",
  "Client:": "العميل:",
  "Address:": "العنوان:",
  "Specialist:": "الأخصائي:",
  "Schedule:": "الموعد:",
  "Notes:": "ملاحظات:",
  "Reference ID:": "الرقم المرجعي:",
  "None provided": "لا توجد ملاحظات",
  "Virtual Call Counseling": "استشارة عبر مكالمة فيديو",
  "Home Visit & Inspection": "فحص بزيارة منزلية",
  "Yaala Assiri - Water Specialist": "يالا عسيري (أخصائية مياه)",
  "Eng. Michael Vance - Filtration Systems Specialist": "م. مايكل فانس (خبير أنظمة الترشيح)",
  "Elena Rostova - Aquatic & Bio-Safety Specialist": "إيلينا روستوفا (أخصائية الأحياء المائية)",
  "10:00 AM - 11:00 AM": "10:00 – 11:00 صباحًا",
  "02:00 PM - 03:00 PM": "02:00 – 03:00 مساءً",
  "05:00 PM - 06:00 PM": "05:00 – 06:00 مساءً"
};

// Shortcut: write an element id instead of document.getElementById
function get(id) {
  return document.getElementById(id);
}

// Returns the Arabic word if we are on the Arabic page, otherwise English
function translate(word) {
  if (isArabic === true && arabicText[word]) {
    return arabicText[word];
  }
  return word;
}


/* ---------------------------------------------------------
   2. Preset samples
   --------------------------------------------------------- */

var presets = {
  tap: { id: "Kitchen Tap - Home", source: "Drinking / Municipal Tap", ph: 7.4, turbidity: 0.8, tds: 180, chlorine: 0.5, iron: 0.05, hardness: 120, temp: 21 },
  aquarium: { id: "Aquarium Tank #1", source: "Aquarium / Fish Tank", ph: 6.9, turbidity: 1.2, tds: 220, chlorine: 0.0, iron: 0.02, hardness: 90, temp: 25 },
  well: { id: "Submersible Well", source: "Groundwater / Well", ph: 6.2, turbidity: 4.5, tds: 650, chlorine: 0.0, iron: 1.8, hardness: 420, temp: 19 },
  polluted: { id: "Pond Sample - Yard", source: "Pond / Lake Sample", ph: 9.1, turbidity: 8.5, tds: 920, chlorine: 2.5, iron: 0.9, hardness: 510, temp: 28 }
};

var arabicPresetIds = {
  tap: "صنبور المطبخ - المنزل",
  aquarium: "حوض أسماك رقم 1",
  well: "بئر غاطس",
  polluted: "عينة بركة - الحديقة"
};


/* ---------------------------------------------------------
   3. When the page loads
   --------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", function () {

  var historyLog = [];

  /* ---- backend connection ----
     The server (server.js) saves each form submit. If the server is
     not reachable (for example the page is opened as a local file),
     the item is kept in localStorage and sent again on the next load. */
  var apiBase = window.location.protocol.indexOf("http") === 0 ? "" : "http://localhost:3000";

  function queuePending(kind, payload) {
    try {
      var key = "aquapure_pending_" + kind;
      var items = JSON.parse(localStorage.getItem(key) || "[]");
      items.push(payload);
      localStorage.setItem(key, JSON.stringify(items));
    } catch (e) { /* storage unavailable: data stays in the page only */ }
  }

  function takePending(kind) {
    try {
      var key = "aquapure_pending_" + kind;
      var items = JSON.parse(localStorage.getItem(key) || "[]");
      localStorage.removeItem(key);
      return items;
    } catch (e) {
      return [];
    }
  }

  // POST JSON to the backend; resolves with the saved record, or null on failure
  function postToServer(path, payload) {
    return fetch(apiBase + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (response) {
      if (!response.ok) { throw new Error("Server answered " + response.status); }
      return response.json();
    }).catch(function () {
      return null;
    });
  }

  function saveWaterTest(payload) {
    return postToServer("/api/water-tests", payload).then(function (saved) {
      if (!saved) { queuePending("water-tests", payload); }
      return saved;
    });
  }

  function saveBooking(payload) {
    return postToServer("/api/bookings", payload).then(function (saved) {
      if (!saved) { queuePending("bookings", payload); }
      return saved;
    });
  }

  // resend anything that could not be saved earlier
  function flushPending() {
    takePending("water-tests").forEach(function (payload) { postToServer("/api/water-tests", payload); });
    takePending("bookings").forEach(function (payload) { postToServer("/api/bookings", payload); });
  }

  // load past tests from the server so the history table survives a refresh
  function loadHistoryFromServer() {
    flushPending();
    fetch(apiBase + "/api/water-tests")
      .then(function (response) {
        if (!response.ok) { throw new Error("Server answered " + response.status); }
        return response.json();
      })
      .then(function (tests) {
        if (!Array.isArray(tests) || tests.length === 0) { return; }
        historyLog = tests.map(function (test) {
          return {
            id: test.sampleId,
            source: test.source,
            ph: test.ph,
            tds: test.tds,
            turbidity: test.turbidity,
            score: test.score,
            status: test.status || ""
          };
        });
        updateHistoryTable();
      })
      .catch(function () { /* server offline: keep the empty in-page history */ });
  }

  loadHistoryFromServer();

  /* ---- buttons in the hero section ---- */

  // There are no header tabs any more: the verification form and the
  // counseling section both sit on the page, one under the other.
  // These two buttons simply scroll down to the right section.
  var heroButtons = document.querySelectorAll("[data-goto-tab]");

  heroButtons.forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();

      var where = button.getAttribute("data-goto-tab");
      var target = get("input-panel");

      if (where === "counseling") {
        target = get("counseling-tab");
      }

      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---- pretty dropdown lists ---- */

  // The browser draws its own grey highlight for a <select> list and CSS
  // cannot change it. So we keep each <select> (it still holds the value)
  // but hide it, and show a small list of our own under a styled button.

  var dropDowns = [];

  function buildDropdown(select) {
    var box = document.createElement("div");
    box.className = "dropdown";

    select.parentNode.insertBefore(box, select);
    box.appendChild(select);
    select.className = "dropdown-native";
    select.setAttribute("tabindex", "-1");

    var button = document.createElement("button");
    button.type = "button";
    button.className = "dropdown-button";

    var chosenText = document.createElement("span");
    chosenText.className = "dropdown-text";

    var arrow = document.createElement("i");
    arrow.className = "fa-solid fa-chevron-down";

    button.appendChild(chosenText);
    button.appendChild(arrow);

    var list = document.createElement("ul");
    list.className = "dropdown-list";

    var drop = { select: select, text: chosenText, items: [], box: box };
    dropDowns.push(drop);

    function addItem(option, index) {
      var item = document.createElement("li");
      var itemButton = document.createElement("button");

      itemButton.type = "button";
      itemButton.className = "dropdown-item";
      itemButton.textContent = option.text;

      itemButton.addEventListener("click", function () {
        // update the real select, then redraw the button and the highlight
        select.selectedIndex = index;
        select.value = option.value;
        box.classList.remove("open");
        refreshDropdowns();
      });

      item.appendChild(itemButton);
      list.appendChild(item);
      drop.items.push(itemButton);
    }

    for (var i = 0; i < select.options.length; i++) {
      addItem(select.options[i], i);
    }

    button.addEventListener("click", function () {
      box.classList.toggle("open");
    });

    box.appendChild(button);
    box.appendChild(list);
  }

  // Copies the value of each select into its button, and marks the chosen row
  function refreshDropdowns() {
    dropDowns.forEach(function (drop) {
      var select = drop.select;
      var chosenIndex = 0;

      // look up which option matches the current value
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === select.value) {
          chosenIndex = i;
        }
      }

      drop.text.textContent = select.options[chosenIndex].text;

      for (var n = 0; n < drop.items.length; n++) {
        if (n === chosenIndex) {
          drop.items[n].classList.add("is-selected");
        } else {
          drop.items[n].classList.remove("is-selected");
        }
      }
    });
  }

  document.querySelectorAll(".form-field select").forEach(buildDropdown);
  refreshDropdowns();

  // clicking anywhere else closes an open list or calendar
  document.addEventListener("click", function (event) {
    dropDowns.forEach(function (drop) {
      if (!drop.box.contains(event.target)) {
        drop.box.classList.remove("open");
      }
    });

    if (dateBox && !dateBox.contains(event.target)) {
      dateBox.classList.remove("open");
    }
  });

  /* ---- calendar for the preferred date ---- */

  // Chrome's own calendar popup cannot be coloured with CSS, so we draw a
  // small one. The real <input type="date"> stays in the page and keeps the
  // chosen day in the "yyyy-mm-dd" format that JavaScript needs.

  var monthNames = isArabic
    ? ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
    : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  var dayNames = isArabic
    ? ["إث", "ثل", "أر", "خم", "جم", "سب", "أح"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  var datePlaceholder = isArabic ? "يوم/شهر/سنة" : "dd/mm/yyyy";

  var dateInput = get("booking-date");
  var dateBox, dateText, datePanel, dateGrid, dateTitle;
  var viewYear = new Date().getFullYear();
  var viewMonth = new Date().getMonth();

  function twoDigits(number) {
    if (number < 10) {
      return "0" + number;
    }
    return "" + number;
  }

  // reads the date from the real input, or null when it is empty
  function readDate() {
    if (dateInput.value === "") {
      return null;
    }

    var parts = dateInput.value.split("-");

    return {
      year: Number(parts[0]),
      month: Number(parts[1]) - 1,
      day: Number(parts[2])
    };
  }

  function updateDateText() {
    var chosen = readDate();

    if (chosen === null) {
      dateText.textContent = datePlaceholder;
      return;
    }

    dateText.textContent = twoDigits(chosen.day) + "/" + twoDigits(chosen.month + 1) + "/" + chosen.year;
  }

  function changeMonth(step) {
    viewMonth = viewMonth + step;

    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear = viewYear + 1;
    }

    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear = viewYear - 1;
    }

    renderCalendar();
  }

  function chooseDay(day) {
    dateInput.value = viewYear + "-" + twoDigits(viewMonth + 1) + "-" + twoDigits(day);
    updateDateText();
    dateBox.classList.remove("open");
    get("date-error").classList.add("hidden");
  }

  function renderCalendar() {
    var chosen = readDate();
    var today = new Date();

    dateTitle.textContent = monthNames[viewMonth] + " " + viewYear;
    dateGrid.innerHTML = "";

    for (var d = 0; d < 7; d++) {
      var dayName = document.createElement("span");
      dayName.className = "calendar-dow";
      dayName.textContent = dayNames[d];
      dateGrid.appendChild(dayName);
    }

    // 0 = Sunday ... 6 = Saturday, and our week starts on Monday
    var firstDay = new Date(viewYear, viewMonth, 1).getDay();
    var emptyCells = (firstDay + 6) % 7;

    for (var e = 0; e < emptyCells; e++) {
      var empty = document.createElement("span");
      empty.className = "calendar-day is-empty";
      dateGrid.appendChild(empty);
    }

    var dayCount = new Date(viewYear, viewMonth + 1, 0).getDate();

    function addDay(day) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = day;

      if (day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear()) {
        button.className = button.className + " is-today";
      }

      if (chosen && day === chosen.day && viewMonth === chosen.month && viewYear === chosen.year) {
        button.className = button.className + " is-selected";
      }

      button.addEventListener("click", function () {
        chooseDay(day);
      });

      dateGrid.appendChild(button);
    }

    for (var day = 1; day <= dayCount; day++) {
      addDay(day);
    }
  }

  function buildDatePicker() {
    dateBox = document.createElement("div");
    dateBox.className = "datepicker";

    dateInput.parentNode.insertBefore(dateBox, dateInput);
    dateBox.appendChild(dateInput);
    dateInput.className = "datepicker-native";

    var button = document.createElement("button");
    button.type = "button";
    button.className = "dropdown-button";

    dateText = document.createElement("span");
    dateText.className = "dropdown-text";

    var icon = document.createElement("i");
    icon.className = "fa-regular fa-calendar";

    button.appendChild(dateText);
    button.appendChild(icon);

    datePanel = document.createElement("div");
    datePanel.className = "calendar";

    var head = document.createElement("div");
    head.className = "calendar-head";

    var previous = document.createElement("button");
    previous.type = "button";
    previous.className = "calendar-nav";
    previous.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    previous.addEventListener("click", function () {
      changeMonth(-1);
    });

    dateTitle = document.createElement("strong");
    dateTitle.className = "calendar-title";

    var next = document.createElement("button");
    next.type = "button";
    next.className = "calendar-nav";
    next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    next.addEventListener("click", function () {
      changeMonth(1);
    });

    head.appendChild(previous);
    head.appendChild(dateTitle);
    head.appendChild(next);

    dateGrid = document.createElement("div");
    dateGrid.className = "calendar-grid";

    datePanel.appendChild(head);
    datePanel.appendChild(dateGrid);

    button.addEventListener("click", function () {
      dateBox.classList.toggle("open");

      if (dateBox.classList.contains("open")) {
        var chosen = readDate();

        if (chosen) {
          viewYear = chosen.year;
          viewMonth = chosen.month;
        }

        renderCalendar();
      }
    });

    dateBox.appendChild(button);
    dateBox.appendChild(datePanel);

    renderCalendar();
    updateDateText();
  }

  buildDatePicker();

  /* ---- preset buttons ---- */

  var presetButtons = document.querySelectorAll(".preset");

  presetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyPreset(button.getAttribute("data-preset"));
    });
  });

  function applyPreset(type) {
    var sample = presets[type];

    if (!sample) {
      return;
    }

    if (isArabic) {
      get("sample-id").value = arabicPresetIds[type];
    } else {
      get("sample-id").value = sample.id;
    }

    get("water-source").value = sample.source;
    get("ph").value = sample.ph;
    get("turbidity").value = sample.turbidity;
    get("tds").value = sample.tds;
    get("chlorine").value = sample.chlorine;
    get("iron").value = sample.iron;
    get("hardness").value = sample.hardness;
    get("temperature").value = sample.temp;

    refreshDropdowns();
  }

  /* ---- water form ---- */

  get("water-form").addEventListener("submit", function (event) {
    event.preventDefault();
    verifyWater();
  });


  /* -------------------------------------------------------
     4. Check the water and draw the report
     ------------------------------------------------------- */

  function verifyWater() {
    var sampleId = get("sample-id").value;
    var source = get("water-source").value;
    var ph = parseFloat(get("ph").value);
    var turbidity = parseFloat(get("turbidity").value);
    var tds = parseFloat(get("tds").value);
    var chlorine = parseFloat(get("chlorine").value);
    var iron = parseFloat(get("iron").value);
    var hardness = parseFloat(get("hardness").value);
    var temp = parseFloat(get("temperature").value);

    var score = 100;
    var issues = [];
    var isAquarium = source.indexOf("Aquarium") !== -1;

    // pH (safe range 6.5 - 8.5)
    var phStatus = "Ideal";
    if (ph < 6.5) {
      phStatus = "Too Acidic";
      score = score - 20;
      issues.push("pH is dangerously low (acidic water). May cause pipe corrosion or harm fish.");
    } else if (ph > 8.5) {
      phStatus = "Too Alkaline";
      score = score - 20;
      issues.push("pH is high (alkaline water). Can cause scaling and unpleasant taste.");
    }

    // turbidity (ideal under 1 NTU, maximum 5)
    var turbidityStatus = "Ideal";
    if (turbidity > 5) {
      turbidityStatus = "High Clarity Risk";
      score = score - 25;
      issues.push("High turbidity (>5 NTU). Indicates cloudy water or microbial presence.");
    } else if (turbidity > 1) {
      turbidityStatus = "Acceptable";
      score = score - 5;
    }

    // TDS (maximum 500 ppm)
    var tdsStatus = "Ideal";
    if (tds > 500) {
      tdsStatus = "Elevated Dissolved Solids";
      score = score - 25;
      issues.push("TDS exceeds 500 ppm limit. High mineral contents or potential contamination.");
    }

    // chlorine
    var chlorineStatus = "Ideal";
    if (isAquarium && chlorine > 0) {
      chlorineStatus = "Toxic for Aquatic Life";
      score = score - 40;
      issues.push("CRITICAL: Aquarium water contains chlorine, which is fatal for fish!");
    } else if (!isAquarium && chlorine > 4) {
      chlorineStatus = "Excessive Chlorine";
      score = score - 20;
      issues.push("Chlorine exceeds safety limits (max 4.0 mg/L). Strong chemical taste/odor.");
    }

    // iron (WHO limit 0.3 mg/L)
    var ironStatus = "Ideal";
    if (iron > 0.3) {
      ironStatus = "High Iron";
      score = score - 20;
      issues.push("High iron detected (>0.3 mg/L). Causes rusty stains, metallic taste and discoloured water.");
    }

    // hardness (soft under 150, very hard over 300)
    var hardnessStatus = "Soft";
    if (hardness > 300) {
      hardnessStatus = "Very Hard";
      score = score - 18;
      issues.push("Hardness exceeds 300 mg/L. Scale buildup in pipes, heaters and appliances.");
    } else if (hardness > 150) {
      hardnessStatus = "Moderately Hard";
      score = score - 5;
    }

    // temperature (comfort range 15 - 25)
    var tempStatus = "Normal";
    if (temp < 15 || temp > 25) {
      tempStatus = "Outside Comfort Range";
      score = score - 3;
    }

    if (score < 0) {
      score = 0;
    }

    // verdict badge
    var badgeClass = "badge-safe";
    var badgeIcon = "fa-circle-check";
    var statusText = isAquarium ? "Safe for Aquatic Life" : "Safe to Drink";

    if (score < 60) {
      badgeClass = "badge-danger";
      badgeIcon = "fa-triangle-exclamation";
      statusText = isAquarium ? "Unsafe for Aquatic Life" : "Unsafe";
    } else if (score < 85) {
      badgeClass = "badge-warn";
      badgeIcon = "fa-filter-circle-xmark";
      statusText = "Needs Filtration";
    }

    // recommended treatment
    var treatments = [];

    if (iron > 0.3) {
      treatments.push({
        title: "Iron Removal Plant",
        detail: "High Iron detected → Recommended: Iron Removal Plant (oxidation + filtration)."
      });
    }
    if (hardness > 300) {
      treatments.push({
        title: "Water Softener",
        detail: "High Hardness detected → Recommended: Water Softener (ion exchange)."
      });
    } else if (hardness > 150) {
      treatments.push({
        title: "Water Softener (Optional)",
        detail: "Moderately hard water → a Water Softener will reduce scale and improve soap lather."
      });
    }
    if (tds > 500) {
      treatments.push({
        title: "Reverse Osmosis System",
        detail: "Elevated TDS detected → Recommended: Reverse Osmosis (RO) system."
      });
    }
    if (turbidity > 5) {
      treatments.push({
        title: "Sediment Pre-Filter",
        detail: "High Turbidity detected → Recommended: 5-micron sediment pre-filter."
      });
    }
    if (ph < 6.5) {
      treatments.push({
        title: "pH Correction Filter",
        detail: "Acidic water detected → Recommended: calcite / alkaline remineralizer filter."
      });
    }
    if (!isAquarium && chlorine > 4) {
      treatments.push({
        title: "Activated Carbon Filter",
        detail: "Excess Chlorine detected → Recommended: activated carbon dechlorination filter."
      });
    }
    if (isAquarium && chlorine > 0) {
      treatments.push({
        title: "Water Conditioner",
        detail: "Chlorine present → Recommended: immediate dechlorinator before adding fish."
      });
    }

    // simple actions to take
    var actions = [];

    if (isAquarium && chlorine > 0) {
      actions.push("Add an immediate dechlorinator / tap water conditioner before adding fish.");
    }
    if (iron > 0.3) {
      actions.push("Install an iron removal plant and re-test after 48 hours of operation.");
    }
    if (hardness > 300) {
      actions.push("Install a water softener to protect pipes, heaters and appliances from scale.");
    }
    if (tds > 500) {
      actions.push("Use a Reverse Osmosis (RO) filtration system to reduce dissolved solids.");
    }
    if (ph < 6.5) {
      actions.push("Use an alkaline remineralizer or calcite filter to raise pH.");
    }
    if (turbidity > 5) {
      actions.push("Install a sediment pre-filter (5 micron) to clarify cloudy water.");
    }
    if (actions.length === 0) {
      actions.push("Water quality parameters meet WHO standards! No action required.");
    }

    // ---- build the report ----

    var card = get("results-card");
    card.className = "card report";

    var date = new Date().toLocaleString(isArabic ? "ar-EG-u-nu-latn" : "en-US");

    var html = "";

    // header: sample name + badge
    html += '<div class="report-top">';
    html += '<div>';
    html += '<span class="report-small">' + translate("Analysis Result") + "</span>";
    html += '<h3 class="report-id">' + sampleId + "</h3>";
    html += '<p class="report-meta">' + translate("Source:") + " " + translate(source) + "</p>";
    html += '<p class="report-meta">' + translate("Reported:") + " " + date + "</p>";
    html += "</div>";
    html += '<div class="badge ' + badgeClass + '">';
    html += '<i class="fa-solid ' + badgeIcon + '"></i>';
    html += "<span>" + translate(statusText) + "</span>";
    html += '<span class="score">· ' + translate("Score") + " " + score + "/100</span>";
    html += "</div>";
    html += "</div>";

    // parameter tiles
    html += '<div class="tile-grid">';
    html += makeTile("pH Level", ph, phStatus);
    html += makeTile("TDS Value", tds + " ppm", tdsStatus);
    html += makeTile("Turbidity", turbidity + " NTU", turbidityStatus);
    html += makeTile("Chlorine", chlorine + " mg/L", chlorineStatus);
    html += makeTile("Iron", iron + " mg/L", ironStatus);
    html += makeTile("Hardness", hardness + " mg/L", hardnessStatus);
    html += makeTile("Temperature", temp + " °C", tempStatus, "tile-wide", " · " + translate("Normal 15-25°C"));
    html += "</div>";

    // treatment panel
    html += '<div class="panel panel-treatment">';
    html += '<h4 class="panel-title"><i class="fa-solid fa-screwdriver-wrench"></i> ' + translate("Recommended Treatment") + "</h4>";

    if (treatments.length > 0) {
      html += '<ul class="panel-list">';
      for (var t = 0; t < treatments.length; t++) {
        html += "<li><strong>" + translate(treatments[t].title) + "</strong> — " + translate(treatments[t].detail) + "</li>";
      }
      html += "</ul>";
    } else {
      html += '<p class="panel-text">' + translate("No treatment required — all measured parameters are within safe limits.") + "</p>";
    }
    html += "</div>";

    // actions panel
    html += '<div class="panel panel-actions">';
    html += '<h4 class="panel-title"><i class="fa-solid fa-lightbulb"></i> ' + translate("Recommended Actions:") + "</h4>";
    html += '<ul class="panel-list">';
    for (var a = 0; a < actions.length; a++) {
      html += "<li>" + translate(actions[a]) + "</li>";
    }
    html += "</ul>";
    html += "</div>";

    // problems panel (only when there are problems)
    if (issues.length > 0) {
      html += '<div class="panel panel-issues">';
      html += '<h4 class="panel-title"><i class="fa-solid fa-triangle-exclamation"></i> ' + translate("Flagged Issues") + "</h4>";
      html += '<ul class="panel-list issues">';
      for (var n = 0; n < issues.length; n++) {
        html += "<li>" + translate(issues[n]) + "</li>";
      }
      html += "</ul>";
      html += "</div>";
    }

    // print / PDF buttons
    html += '<div class="report-actions">';
    html += '<button type="button" class="btn btn-primary report-action"><i class="fa-solid fa-file-pdf"></i> ' + translate("Download PDF Report") + "</button>";
    html += '<button type="button" class="btn btn-ghost report-action"><i class="fa-solid fa-print"></i> ' + translate("Print Result") + "</button>";
    html += "</div>";

    card.innerHTML = html;

    // both buttons open the print window, where you can also "Save as PDF"
    var reportButtons = card.querySelectorAll(".report-action");

    reportButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        window.print();
      });
    });

    // add this sample to the table
    historyLog.unshift({
      id: sampleId,
      source: source,
      ph: ph,
      tds: tds,
      turbidity: turbidity,
      score: score,
      status: statusText
    });

    updateHistoryTable();

    // save the test on the server so it is kept after a refresh
    saveWaterTest({
      sampleId: sampleId,
      source: source,
      ph: ph,
      turbidity: turbidity,
      tds: tds,
      chlorine: chlorine,
      iron: iron,
      hardness: hardness,
      temperature: temp,
      score: score,
      status: statusText,
      lang: isArabic ? "ar" : "en"
    }).then(function (saved) {
      if (!saved) {
        alert("Could not save the test on the server. If the CSV file is open in Excel, close it and try again. The request is kept in this browser and will be sent again later.");
      }
    });
  }

  // one small box in the report
  function makeTile(label, value, status, extraClass, statusSuffix) {
    var statusColour = "is-good";

    if (status === "Acceptable" || status === "Moderately Hard" || status === "Outside Comfort Range") {
      statusColour = "is-warn";
    }
    if (status === "Too Acidic" || status === "Too Alkaline" || status === "High Clarity Risk" ||
        status === "Elevated Dissolved Solids" || status === "Toxic for Aquatic Life" ||
        status === "Excessive Chlorine" || status === "High Iron" || status === "Very Hard") {
      statusColour = "is-bad";
    }

    var tileClass = "tile";

    if (extraClass) {
      tileClass = tileClass + " " + extraClass;
    }

    var statusText = status;

    if (statusSuffix) {
      statusText = statusText + statusSuffix;
    }

    var html = "";
    html += '<div class="' + tileClass + '">';
    html += '<span class="tile-label">' + translate(label) + "</span>";
    html += '<div class="tile-value" dir="ltr">' + value + "</div>";
    html += '<span class="tile-status ' + statusColour + '">' + translate(statusText) + "</span>";
    html += "</div>";

    return html;
  }


  /* -------------------------------------------------------
     5. History table
     ------------------------------------------------------- */

  function updateHistoryTable() {
    var body = get("history-log");
    var html = "";

    for (var i = 0; i < historyLog.length; i++) {
      var item = historyLog[i];

      html += "<tr>";
      html += '<td><strong>' + item.id + "</strong></td>";
      html += "<td>" + translate(item.source) + "</td>";
      html += "<td>" + item.ph + "</td>";
      html += "<td>" + item.tds + "</td>";
      html += "<td>" + item.turbidity + "</td>";
      html += "<td>" + item.score + "%</td>";
      html += "<td>" + makeMiniBadge(item.score, item.status) + "</td>";
      html += "</tr>";
    }

    body.innerHTML = html;
  }

  // small coloured label inside the table
  function makeMiniBadge(score, status) {
    var colour = "mini-safe";

    if (score < 60) {
      colour = "mini-danger";
    } else if (score < 85) {
      colour = "mini-warn";
    }

    return '<span class="mini-badge ' + colour + '">' + translate(status) + "</span>";
  }


  /* -------------------------------------------------------
     6. Counseling form
     ------------------------------------------------------- */

  var typeRadios = document.querySelectorAll('input[name="counseling_type"]');

  typeRadios.forEach(function (radio) {
    radio.addEventListener("change", showAddressField);
  });

  function showAddressField() {
    var chosen = document.querySelector('input[name="counseling_type"]:checked').value;
    var addressBox = get("address-container");
    var addressInput = get("client-address");

    if (chosen === "Home Visit & Inspection") {
      addressBox.classList.remove("hidden");
      addressInput.setAttribute("required", "required");
    } else {
      addressBox.classList.add("hidden");
      addressInput.removeAttribute("required");
    }
  }

  get("counseling-form").addEventListener("submit", function (event) {
    event.preventDefault();
    submitCounseling();
  });

  function submitCounseling() {
    var type = document.querySelector('input[name="counseling_type"]:checked').value;
    var name = get("client-name").value;
    var phone = get("client-phone").value;
    var address = get("client-address").value;
    var specialist = get("specialist-select").value;
    var date = get("booking-date").value;
    var time = get("booking-time").value;
    var notes = get("issue-notes").value;

    // the date field has no HTML "required" any more, so we check it here
    if (date === "") {
      get("date-error").classList.remove("hidden");
      return;
    }

    if (notes === "") {
      notes = translate("None provided");
    }

    // save the booking on the server so it is kept after a refresh
    saveBooking({
      type: type,
      name: name,
      phone: phone,
      address: address,
      specialist: specialist,
      date: date,
      time: time,
      notes: get("issue-notes").value,
      lang: isArabic ? "ar" : "en"
    }).then(function (saved) {
      if (!saved) {
        alert("Could not save the booking on the server. If the CSV file is open in Excel, close it and try again. The request is kept in this browser and will be sent again later.");
      }
    });

    var html = "";

    html += "<p><strong>" + translate("Service:") + "</strong> " + translate(type) + "</p>";
    html += "<p><strong>" + translate("Client:") + "</strong> " + name + " (" + phone + ")</p>";

    if (type.indexOf("Home") !== -1) {
      html += "<p><strong>" + translate("Address:") + "</strong> " + address + "</p>";
    }

    html += "<p><strong>" + translate("Specialist:") + "</strong> " + translate(specialist) + "</p>";
    html += "<p><strong>" + translate("Schedule:") + "</strong> " + date + " — " + translate(time) + "</p>";
    html += "<p><strong>" + translate("Notes:") + "</strong> " + notes + "</p>";
    html += '<div class="modal-note"><i class="fa-solid fa-circle-info"></i> ' +
            translate("Reference ID:") + " #AQ-" + Math.floor(100000 + Math.random() * 900000) + "</div>";

    get("modal-details").innerHTML = html;
    get("booking-modal").classList.remove("hidden");
  }

  get("close-modal-btn").addEventListener("click", function () {
    get("booking-modal").classList.add("hidden");
    get("counseling-form").reset();
    showAddressField();
    refreshDropdowns();
    updateDateText();
  });

});
