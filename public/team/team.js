// Members area: sign in, edit card links and CV, manage "latest news" cards
// (news managers) and make set-password links (team leader).
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const views = { login: $("#view-login"), setpass: $("#view-setpass"), dash: $("#view-dash") };
const statusEl = $("#status");
let me = null;
let posts = [];

const LINK_KINDS = ["call", "email", "linkedin", "github", "portfolio"];
const ICONS = { call: "icon-phone", email: "icon-mail", linkedin: "icon-linkedin", github: "icon-github", portfolio: "icon-portfolio", cv: "icon-cv" };
const LABELS = { call: "اتصال", email: "إيميل", linkedin: "لينكدإن", github: "GitHub", portfolio: "البورتفوليو", cv: "السيرة الذاتية" };

// ---------- Helpers ----------

const api = async (path, { method = "GET", body, form } = {}) => {
  const options = { method, headers: {}, credentials: "same-origin" };
  if (form) options.body = form;
  else if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(path, options);
  } catch (error) {
    throw Object.assign(new Error("تعذّر الاتصال بالموقع. تحققي من الإنترنت وحاولي مرة أخرى."), { status: 0 });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && me) showLogin("انتهت الجلسة، سجّلي الدخول من جديد.");
    throw Object.assign(new Error(data.message || "حدث خطأ غير متوقع. حاولي مرة أخرى."), { status: response.status, data });
  }
  return data;
};

let statusTimer;
const say = (text) => {
  statusEl.textContent = text;
  statusEl.classList.toggle("is-visible", Boolean(text));
  clearTimeout(statusTimer);
  if (text) statusTimer = setTimeout(() => say(""), 4000);
};

const showError = (form, message) => {
  const box = $("[data-error]", form);
  if (!box) return;
  box.textContent = message || "";
  box.hidden = !message;
};

// Disables a form's buttons while a request runs.
const busy = async (form, task) => {
  const buttons = form.querySelectorAll("button");
  buttons.forEach((b) => (b.disabled = true));
  showError(form, "");
  try {
    return await task();
  } catch (error) {
    showError(form, error.message);
    return undefined;
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
};

const show = (name) => {
  Object.entries(views).forEach(([key, el]) => (el.hidden = key !== name));
  $("#logout").hidden = name !== "dash";
  $("#team-who").hidden = name !== "dash";
};

const iconSvg = (id) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
};

const formatSize = (bytes) =>
  bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} كيلوبايت` : `${(bytes / 1048576).toFixed(1)} ميجابايت`;
const formatDate = (ms) => new Date(ms).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { year: "numeric", month: "long", day: "numeric" });

// ---------- Sign in / set password ----------

const showLogin = (message) => {
  me = null;
  show("login");
  if (message) say(message);
  $("#login-form input[name=email]").focus();
};

$("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  busy(form, async () => {
    await api("/api/auth/login", { method: "POST", body: { email: form.email.value, password: form.password.value } });
    form.reset();
    await loadDashboard();
  });
});

const token = new URLSearchParams(location.search).get("token");

const startSetPassword = async () => {
  show("setpass");
  const form = $("#setpass-form");
  try {
    const invite = await api(`/api/auth/set-password?token=${encodeURIComponent(token)}`);
    $("#setpass-lead").textContent = `أهلًا ${invite.name}، اختاري كلمة مرور لحسابك (${invite.email}).`;
    form.email.value = invite.email;
    form.password.focus();
  } catch (error) {
    $("#setpass-lead").textContent = error.message;
    form.hidden = true;
  }
};

$("#setpass-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.password.value !== form.confirm.value) {
    showError(form, "كلمتا المرور غير متطابقتين.");
    return;
  }
  busy(form, async () => {
    await api("/api/auth/set-password", { method: "POST", body: { token, password: form.password.value } });
    history.replaceState(null, "", location.pathname);
    form.reset();
    await loadDashboard();
    say("تم حفظ كلمة المرور. أهلًا بك!");
  });
});

$("#logout").addEventListener("click", async () => {
  await api("/api/auth/logout", { method: "POST" }).catch(() => {});
  showLogin("تم تسجيل الخروج.");
});

// ---------- Dashboard ----------

const loadDashboard = async () => {
  me = await api("/api/me");
  show("dash");
  $("#dash-title").textContent = `أهلًا ${me.name.split(" ")[0]}`;
  $("#team-who").textContent = me.name;
  $("#password-form").email.value = me.email;
  document.querySelectorAll("[data-need]").forEach((el) => {
    el.hidden = !(el.dataset.need === "admin" ? me.isAdmin : me.canNews);
  });
  $("#news-admin").hidden = !me.canNews;
  $("#members-admin").hidden = !me.isAdmin;
  fillLinks(me.links);
  fillCv(me.cv);
  if (me.canNews) loadNews();
  if (me.isAdmin) loadMembers();
};

// ---------- Links ----------

const linksForm = $("#links-form");

const previewLinks = () => {
  const box = $("#links-preview");
  box.replaceChildren();
  for (const kind of [...LINK_KINDS, "cv"]) {
    const filled = kind === "cv" ? Boolean(me?.cv?.url) : linksForm[kind].value.trim() !== "";
    if (!filled) continue;
    const icon = document.createElement("span");
    icon.className = "icon-btn";
    icon.title = LABELS[kind];
    icon.append(iconSvg(ICONS[kind]));
    box.append(icon);
  }
  if (!box.children.length) box.textContent = "لا توجد أيقونات بعد.";
};

const fillLinks = (links) => {
  for (const kind of LINK_KINDS) {
    const input = linksForm[kind];
    let value = links[kind] || "";
    if (kind === "call" && value.startsWith("+9665")) value = `0${value.slice(4)}`;
    input.value = value;
    input.removeAttribute("aria-invalid");
    const error = $(`[data-kind="${kind}"] .field-error`, linksForm);
    error.hidden = true;
  }
  previewLinks();
};

linksForm.addEventListener("input", previewLinks);

linksForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const links = Object.fromEntries(LINK_KINDS.map((kind) => [kind, linksForm[kind].value]));
  busy(linksForm, async () => {
    LINK_KINDS.forEach((kind) => {
      linksForm[kind].removeAttribute("aria-invalid");
      $(`[data-kind="${kind}"] .field-error`, linksForm).hidden = true;
    });
    try {
      const result = await api("/api/me/links", { method: "PUT", body: { links } });
      me.links = result.links;
      fillLinks(result.links);
      say("تم حفظ الروابط. تظهر في بطاقتك بالموقع الآن.");
    } catch (error) {
      const fields = error.data?.fields || {};
      Object.entries(fields).forEach(([kind, message]) => {
        const input = linksForm[kind];
        const box = $(`[data-kind="${kind}"] .field-error`, linksForm);
        if (!input || !box) return;
        input.setAttribute("aria-invalid", "true");
        box.textContent = message;
        box.hidden = false;
      });
      const first = Object.keys(fields)[0];
      if (first) linksForm[first].focus();
      throw error;
    }
  });
});

// ---------- CV ----------

const fillCv = (cv) => {
  const current = $("#cv-current");
  current.replaceChildren();
  if (cv.url) {
    const link = document.createElement("a");
    link.href = cv.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "عرض السيرة الحالية";
    const note = cv.uploaded
      ? ` — ${cv.filename}، ${formatSize(cv.size)}، رُفعت في ${formatDate(cv.uploadedAt)}`
      : " — الملف المنشور مع الموقع";
    current.append(link, note);
  } else {
    current.textContent = "لا توجد سيرة ذاتية في بطاقتك بعد.";
  }
  $("#cv-delete").hidden = !cv.uploaded;
};

$("#cv-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const file = form.file.files[0];
  if (!file) {
    showError(form, "اختاري ملف السيرة الذاتية.");
    return;
  }
  if (file.size > 1900000) {
    showError(form, "حجم الملف أكبر من 1.9 ميجابايت. صغّري حجم الـ PDF ثم أعيدي الرفع.");
    return;
  }
  const data = new FormData();
  data.append("file", file);
  busy(form, async () => {
    await api("/api/me/cv", { method: "POST", form: data });
    form.reset();
    me = await api("/api/me");
    fillCv(me.cv);
    previewLinks();
    say("تم رفع السيرة الذاتية.");
  });
});

$("#cv-delete").addEventListener("click", () => {
  if (!confirm("حذف السيرة المرفوعة من بطاقتك؟")) return;
  busy($("#cv-form"), async () => {
    await api("/api/me/cv", { method: "DELETE" });
    me = await api("/api/me");
    fillCv(me.cv);
    previewLinks();
    say("تم حذف السيرة المرفوعة.");
  });
});

// ---------- Password ----------

$("#password-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  busy(form, async () => {
    await api("/api/me/password", { method: "POST", body: { current: form.current.value, password: form.password.value } });
    form.current.value = "";
    form.password.value = "";
    say("تم تغيير كلمة المرور.");
  });
});

// ---------- News cards ----------

const embedUrl = (post) => {
  if (post.platform === "x") {
    const id = post.url.match(/status\/(\d+)/)?.[1];
    return id ? `https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=dark&dnt=true&lang=ar` : "";
  }
  const decoded = decodeURIComponent(post.url);
  const match = decoded.match(/(share|ugcPost|activity)[-:](\d{10,})/);
  return match ? `https://www.linkedin.com/embed/feed/update/urn:li:${match[1]}:${match[2]}?collapsed=1` : "";
};

const renderNews = () => {
  const list = $("#news-list");
  list.replaceChildren();
  $("#news-empty").hidden = posts.length > 0;
  posts.forEach((post, index) => {
    const item = $("#news-item").content.firstElementChild.cloneNode(true);
    item.dataset.id = post.id;
    item.dataset.platform = post.platform;
    const frame = $("iframe", item);
    frame.src = embedUrl(post);
    $(".news-admin-meta use", item).setAttribute("href", post.platform === "x" ? "#icon-x" : "#icon-linkedin");
    $(".news-admin-meta span", item).textContent = `البطاقة ${index + 1} — ${post.platform === "x" ? "تغريدة على X" : "منشور على لينكدإن"}`;
    const form = $("form", item);
    form.url.value = post.url;
    $('[data-move="-1"]', item).disabled = index === 0;
    $('[data-move="1"]', item).disabled = index === posts.length - 1;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      busy(form, async () => {
        posts = (await api(`/api/news/${post.id}`, { method: "PUT", body: { url: form.url.value } })).posts;
        renderNews();
        say("تم تحديث البطاقة.");
      });
    });
    $("[data-delete]", item).addEventListener("click", () => {
      if (!confirm("حذف هذه البطاقة من «آخر أخبارنا»؟")) return;
      busy(form, async () => {
        posts = (await api(`/api/news/${post.id}`, { method: "DELETE" })).posts;
        renderNews();
        say("تم حذف البطاقة.");
      });
    });
    item.querySelectorAll("[data-move]").forEach((button) =>
      button.addEventListener("click", () => {
        const ids = posts.map((p) => p.id);
        const to = index + Number(button.dataset.move);
        [ids[index], ids[to]] = [ids[to], ids[index]];
        busy(form, async () => {
          posts = (await api("/api/news/order", { method: "POST", body: { ids } })).posts;
          renderNews();
          say("تم حفظ الترتيب.");
        });
      })
    );
    list.append(item);
  });
};

const loadNews = async () => {
  try {
    posts = (await api("/api/news")).posts;
    renderNews();
  } catch (error) {
    say(error.message);
  }
};

$("#news-add").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  busy(form, async () => {
    posts = (await api("/api/news", { method: "POST", body: { url: form.url.value } })).posts;
    form.reset();
    renderNews();
    say("تمت إضافة البطاقة في بداية «آخر أخبارنا».");
  });
});

// ---------- Members (team leader) ----------

const loadMembers = async () => {
  let members;
  try {
    ({ members } = await api("/api/admin/members"));
  } catch (error) {
    say(error.message);
    return;
  }
  const list = $("#members-list");
  list.replaceChildren();
  for (const member of members) {
    const item = document.createElement("li");
    item.className = "members-admin-item";
    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = member.name;
    const meta = document.createElement("span");
    const roles = [member.isAdmin ? "قائدة الفريق" : null, member.canNews ? "إدارة الأخبار" : null].filter(Boolean);
    const state = member.active ? "مفعّل" : member.inviteExpires ? "بانتظار تعيين كلمة المرور" : "لم يُفعّل بعد";
    meta.textContent = [state, ...roles].join(" — ");
    info.append(name, meta);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-ghost";
    button.textContent = member.active ? "رابط إعادة تعيين كلمة المرور" : "رابط تعيين كلمة المرور";
    const output = document.createElement("div");
    output.className = "invite-output";
    output.hidden = true;

    button.addEventListener("click", async () => {
      if (member.active && !confirm(`إنشاء رابط لإعادة تعيين كلمة مرور ${member.name}؟ كلمة المرور الحالية تبقى تعمل حتى تستخدم الرابط.`)) return;
      button.disabled = true;
      try {
        const { link } = await api("/api/admin/invite", { method: "POST", body: { slug: member.slug } });
        const field = document.createElement("input");
        field.type = "text";
        field.readOnly = true;
        field.dir = "ltr";
        field.value = link;
        field.setAttribute("aria-label", `رابط ${member.name}`);
        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "btn btn-primary";
        copy.textContent = "نسخ الرابط";
        copy.addEventListener("click", async () => {
          field.select();
          try {
            await navigator.clipboard.writeText(link);
          } catch (error) {
            document.execCommand("copy");
          }
          say("تم نسخ الرابط. أرسليه لها بشكل خاص.");
        });
        const hint = document.createElement("small");
        hint.textContent = `أرسلي الرابط لـ ${member.name} فقط. صالح 7 أيام ولمرة واحدة.`;
        output.replaceChildren(field, copy, hint);
        output.hidden = false;
        field.focus();
        field.select();
      } catch (error) {
        say(error.message);
      } finally {
        button.disabled = false;
      }
    });

    item.append(info, button, output);
    list.append(item);
  }
};

// ---------- Start ----------

(async () => {
  if (token) {
    startSetPassword();
    return;
  }
  try {
    await loadDashboard();
  } catch (error) {
    if (error.status === 401) showLogin();
    else {
      showLogin();
      say(error.message);
    }
  }
})();
