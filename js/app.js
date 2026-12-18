// JOOUST Campus Lost & Found - shared JavaScript for all pages.
const STORAGE_KEY = "jooustLostFoundReports";
const sampleItems = [];

function readSavedReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Could not read saved reports:", error);
    return [];
  }
}

async function loadItems() {
  try {
    const response = await fetch("data/items.json");
    if (!response.ok) throw new Error("Could not load the JSON data file.");
    const data = await response.json();
    return [...readSavedReports(), ...data];
  } catch (error) {
    console.error(error);
    // Keep user-submitted reports visible even if the JSON file cannot be loaded.
    return readSavedReports();
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function iconFor(category) {
  const icons = { Electronics: "🎧", Documents: "📄", Clothing: "🧥", Accessories: "🎒", Keys: "🔑", Other: "📦" };
  return icons[category] || "📦";
}

function getPageType() {
  const page = location.pathname.split("/").pop();
  if (page === "lost.html") return "Lost";
  if (page === "found.html") return "Found";
  return "";
}

function renderItems(items) {
  const container = document.getElementById("itemsList");
  if (!container) return;
  const pageType = getPageType();
  const search = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  const category = document.getElementById("categoryFilter")?.value || "";
  const filtered = items.filter(item => {
    const matchesType = !pageType || item.type === pageType;
    const matchesCategory = !category || item.category === category;
    const searchable = `${item.name} ${item.description} ${item.location}`.toLowerCase();
    return matchesType && matchesCategory && searchable.includes(search);
  });

  if (!filtered.length) {
    container.innerHTML = '<div class="empty-state">No matching reports found. Try another search or report the item.</div>';
    return;
  }

  container.innerHTML = filtered.map(item => `
    <article class="item-card">
      ${item.image ? `<img class="item-photo" src="${escapeHTML(item.image)}" alt="Photo of ${escapeHTML(item.name)}" loading="lazy">` : `<div class="item-visual" aria-hidden="true">${iconFor(item.category)}</div>`}
      <div class="item-content">
        <div class="item-top"><span class="status ${item.type.toLowerCase()}">${escapeHTML(item.type)}</span><span class="category">${escapeHTML(item.category)}</span></div>
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
        <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
        <p><strong>Reported by:</strong> ${escapeHTML(item.reporter || "Campus user")}</p>
        ${item.contact ? `<p><strong>Contact:</strong> ${escapeHTML(item.contact)}</p>` : ""}
      </div>
    </article>`).join("");
}

function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }
}

function setupFilters(items) {
  const categorySelect = document.getElementById("categoryFilter");
  if (categorySelect) {
    const categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort();
    categorySelect.innerHTML = '<option value="">All categories</option>' +
      categories.map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
    categorySelect.addEventListener("change", () => renderItems(items));
  }
  document.getElementById("searchInput")?.addEventListener("input", () => renderItems(items));
}


const MAX_IMAGE_SIZE = 1024 * 1024; // 1 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function setupImagePreview() {
  const input = document.getElementById("itemImage");
  const preview = document.getElementById("imagePreview");
  const error = document.querySelector('[data-error-for="itemImage"]');
  if (!input || !preview) return;

  input.addEventListener("change", async () => {
    error.textContent = "";
    preview.hidden = true;
    preview.removeAttribute("src");

    const file = input.files[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      error.textContent = "Please choose a JPG, PNG or WEBP image.";
      input.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      error.textContent = "The image must be 1 MB or smaller.";
      input.value = "";
      return;
    }

    try {
      preview.src = await readImageAsDataURL(file);
      preview.hidden = false;
    } catch (readError) {
      error.textContent = readError.message;
      input.value = "";
    }
  });
}

function setupReportForm() {
  const form = document.getElementById("reportForm");
  if (!form) return;
  const message = document.getElementById("formMessage");
  const imageInput = document.getElementById("itemImage");

  form.addEventListener("submit", async event => {
    event.preventDefault();
    document.querySelectorAll(".field-error").forEach(node => node.textContent = "");
    message.className = "form-message";
    message.textContent = "";

    const fields = {
      reportType: form.elements.type.value,
      itemName: form.elements.name.value.trim(),
      itemCategory: form.elements.category.value,
      itemLocation: form.elements.location.value.trim(),
      itemDate: form.elements.date.value,
      itemDescription: form.elements.description.value.trim(),
      reporterName: form.elements.reporter.value.trim(),
      reporterContact: form.elements.contact.value.trim()
    };
    const required = {
      reportType: "Choose whether the item is lost or found.",
      itemName: "Enter the item name.",
      itemCategory: "Choose a category.",
      itemLocation: "Enter the location.",
      itemDate: "Choose the date.",
      itemDescription: "Describe the item.",
      reporterName: "Enter your name.",
      reporterContact: "Enter a contact method."
    };
    let valid = true;
    Object.entries(required).forEach(([id, errorText]) => {
      if (!fields[id]) {
        document.querySelector(`[data-error-for="${id}"]`).textContent = errorText;
        valid = false;
      }
    });
    if (fields.itemName.length > 60 || fields.itemDescription.length > 500) valid = false;

    const imageFile = imageInput?.files?.[0];
    if (imageFile && !ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      document.querySelector('[data-error-for="itemImage"]').textContent = "Please choose a JPG, PNG or WEBP image.";
      valid = false;
    } else if (imageFile && imageFile.size > MAX_IMAGE_SIZE) {
      document.querySelector('[data-error-for="itemImage"]').textContent = "The image must be 1 MB or smaller.";
      valid = false;
    }
    if (!valid) {
      message.textContent = "Please correct the highlighted fields and try again.";
      message.className = "form-message error";
      return;
    }

    let imageData = "";
    if (imageFile) {
      try {
        imageData = await readImageAsDataURL(imageFile);
      } catch (error) {
        document.querySelector('[data-error-for="itemImage"]').textContent = "The image could not be read. Please choose it again.";
        message.textContent = "Please check the image and try again.";
        message.className = "form-message error";
        return;
      }
    }

    const report = {
      id: `report-${Date.now()}`,
      type: fields.reportType,
      name: fields.itemName,
      category: fields.itemCategory,
      location: fields.itemLocation,
      date: fields.itemDate,
      description: fields.itemDescription,
      reporter: fields.reporterName,
      contact: fields.reporterContact,
      image: imageData
    };
    const saved = readSavedReports();
    saved.unshift(report);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (storageError) {
      message.textContent = "The report could not be saved. The browser may not have enough storage space. Try a smaller image.";
      message.className = "form-message error";
      return;
    }
    form.reset();
    const preview = document.getElementById("imagePreview");
    if (preview) {
      preview.hidden = true;
      preview.removeAttribute("src");
    }
    message.textContent = "Your report and photo have been saved in this browser. Open Home or the Lost/Found page to see it.";
    message.className = "form-message success";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  setupNavigation();
  setupImagePreview();
  setupReportForm();
  const items = await loadItems();
  if (document.getElementById("itemsList")) {
    setupFilters(items);
    renderItems(items);
  }
});
