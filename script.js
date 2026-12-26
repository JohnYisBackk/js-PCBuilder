"use strict";

/* ========================================== */
/* SELECT ELEMENTS */
/* ========================================== */

const header = document.querySelector(".header");

const saveBuildBtn = document.querySelector("#saveBuildBtn");
const resetBtn = document.querySelector("#resetBtn");
const themeBtn = document.querySelector("#themeBtn");

const categoryTabs = document.querySelectorAll(".category-tab");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");

const componentsGrid = document.querySelector("#componentsGrid");

const compatibilityStatus = document.querySelector("#compatibilityStatus");

const selectedCountValue = document.querySelector("#selectedCountValue");
const progressBar = document.querySelector("#progressBar");
const progressFill = document.querySelector("#progressFill");

const selectedComponentsContainer = document.querySelector(
  "#selectedComponents",
);

const buildTotalValue = document.querySelector("#buildTotalValue");
const buildMessage = document.querySelector("#buildMessage");
const viewBuildBtn = document.querySelector("#viewBuildBtn");

/* MODAL ELEMENTS */
const buildModal = document.querySelector("#buildModal");
const closeModalBtn = document.querySelector("#closeModalBtn");
const continueBuildingBtn = document.querySelector("#continueBuildingBtn");

const modalComponents = document.querySelector("#modalComponents");
const modalSelectedCount = document.querySelector("#modalSelectedCount");
const modalCompatibility = document.querySelector("#modalCompatibility");
const modalBuildTotal = document.querySelector("#modalBuildTotal");

/* ========================================== */
/* DATA / STATE */
/* ========================================== */

const API_URL = "./data/components.json";
const STORAGE_KEY = "pcBuilder";
const CURRENCY = "EUR";

const CATEGORIES = [
  { id: "cpu", name: "CPU", icon: "cpu" },
  { id: "gpu", name: "GPU", icon: "gpu" },
  { id: "motherboard", name: "Motherboard", icon: "circuit-board" },
  { id: "ram", name: "RAM", icon: "memory-stick" },
  { id: "storage", name: "Storage", icon: "database" },
  { id: "psu", name: "PSU", icon: "zap" },
  { id: "case", name: "Case", icon: "pc-case" },
  { id: "cooler", name: "Cooler", icon: "fan" },
];

let components = [];
let selectedBuild = {};

let currentTheme = "dark";

let selectedCategory = "cpu";
let searchQuery = "";
let activeSort = "default";

/* ========================================== */
/* SAVE / LOAD DATA */
/* ========================================== */

function saveData() {
  const data = {
    selectedBuild,
    currentTheme,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadData() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);

    if (!storedData) return;

    const parsedData = JSON.parse(storedData);

    selectedBuild = parsedData.selectedBuild || {};
    currentTheme = parsedData.currentTheme || "dark";
  } catch (error) {
    console.error("Failed to load data...", error);
  }
}

/* ========================================== */
/* THEME */
/* ========================================== */

function toggleTheme() {
  currentTheme = currentTheme === "dark" ? "light" : "dark";

  document.body.classList.toggle("light-mode", currentTheme === "light");

  saveData();
}

/* ========================================== */
/* STICKY HEADER */
/* ========================================== */

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 50);
}

/* ========================================== */
/* FETCH COMPONENTS */
/* ========================================== */

async function fetchComponents() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch components...");
    }

    const data = await response.json();

    components = data;
  } catch (error) {
    console.error("Failed to fetch components...", error);
  }
}

/* ========================================== */
/* UPDATE CATEGORY */
/* ========================================== */

function updateCategory(category) {
  selectedCategory = category;

  categoryTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.category === category);
  });

  updateComponents();
}

/* ========================================== */
/* FORMAT CURRENCY */
/* ========================================== */

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
  }).format(amount);
}

/* ========================================== */
/* FORMAT COMPONENT SPECS */
/* ========================================== */

function formatComponentSpecs(component) {
  const specs = component.specs;

  if (component.category === "cpu") {
    return `${specs.cores} Cores · ${specs.boostClockGHz} GHz · ${specs.socket}`;
  }

  if (component.category === "gpu") {
    return `${specs.vramGB} GB VRAM · ${specs.lengthMM} mm`;
  }

  if (component.category === "motherboard") {
    return `${specs.socket} · ${specs.memoryType} · ${specs.formFactor}`;
  }

  if (component.category === "ram") {
    return `${specs.capacityGB} GB · ${specs.memoryType} · ${specs.speedMTs} MT/s`;
  }

  if (component.category === "storage") {
    return `${specs.capacityGB} GB · ${specs.type} · ${specs.interface}`;
  }

  if (component.category === "psu") {
    return `${specs.wattage} W · ${specs.efficiency || "Efficiency unknown"} · ${specs.formFactor}`;
  }

  if (component.category === "case") {
    return `${specs.formFactor} · ${specs.color}`;
  }

  if (component.category === "cooler") {
    return specs.radiatorMM
      ? `${specs.type} · ${specs.radiatorMM} mm`
      : specs.type;
  }

  return "Specifications unavailable";
}

/* ========================================== */
/* CREATE COMPONENT CARD */
/* ========================================== */

function createComponentCard(comp) {
  const component = document.createElement("article");
  component.className = "component-card";
  component.dataset.id = comp.id;

  const isSelected = selectedBuild[comp.category] === comp.id;

  component.classList.toggle("selected", isSelected);

  component.innerHTML = `
  <div class="component-image">
                <img
                  src="${comp.image}"
                  alt="${comp.name}"
                  loading="lazy"
                />

                <span class="selected-badge">
                  <i data-lucide="check"></i>
                 Selected
                </span>
              </div>

              <div class="component-content">
                <h3 class="component-title">${comp.name}</h3>

                <p class="component-specs">${formatComponentSpecs(comp)}</p>

                <div class="component-actions">
                  <span class="component-price">${formatCurrency(comp.price)}</span>

                  <button type="button" class="add-component-btn">
                    <i data-lucide="${isSelected ? "check" : "plus"}"></i>
                    <span>${isSelected ? "Added" : "Add"}</span>
                  </button>
                </div>
              </div> 
  `;

  return component;
}

/* ========================================== */
/* RENDER COMPONENTS */
/* ========================================== */

function renderComponents(list) {
  componentsGrid.innerHTML = "";

  list.forEach((comp) => {
    const card = createComponentCard(comp);
    componentsGrid.appendChild(card);
  });

  lucide.createIcons();
}

/* ========================================== */
/* FILTER COMPONENTS */
/* ========================================== */

function filterComponents() {
  return components.filter((component) => {
    const matchesSearch = component.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesCategory = component.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });
}

/* ========================================== */
/* SORT COMPONENTS */
/* ========================================== */

function sortComponents(list) {
  const sorted = [...list];

  if (activeSort === "price-low") {
    sorted.sort((a, b) => a.price - b.price);
  }

  if (activeSort === "price-high") {
    sorted.sort((a, b) => b.price - a.price);
  }

  if (activeSort === "name-az") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (activeSort === "name-za") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  }

  return sorted;
}

/* ========================================== */
/* CREATE BUILD ITEM */
/* ========================================== */

function createBuildItem(category) {
  const component = components.find(
    (comp) => comp.id === selectedBuild[category.id],
  );

  const item = document.createElement("div");
  item.className = "build-item";
  item.dataset.category = category.id;

  if (component) {
    item.classList.add("selected");

    item.innerHTML = `
    <div class="build-item-image">
              <img
                src="${component.image}"
                alt="${component.name}"
              />
            </div>

            <div class="build-item-info">
              <span class="build-item-category">${category.name}</span>
              <h3 class="build-item-name">${component.name}</h3>
            </div>

            <span class="build-item-price">${formatCurrency(component.price)}</span>

            <button
              type="button"
              class="remove-component-btn"
              aria-label="Remove ${category.name}"
            >
              <i data-lucide="x"></i>
            </button> 
    `;
  } else {
    item.innerHTML = `
      <div class="build-item-image">
              <i data-lucide="${category.icon}"></i>
            </div>

            <div class="build-item-info">
              <span class="build-item-category">${category.name}</span>
              <p class="build-item-placeholder">Select component</p>
            </div>

            <button
              type="button"
              class="select-component-btn"
              aria-label="Select ${category.name}"
            >
              <i data-lucide="plus"></i>
            </button> 
    `;
  }
  return item;
}

/* ========================================== */
/* RENDER BUILD */
/* ========================================== */

function renderBuild() {
  selectedComponentsContainer.innerHTML = "";

  CATEGORIES.forEach((category) => {
    const item = createBuildItem(category);
    selectedComponentsContainer.appendChild(item);
  });

  lucide.createIcons();
}

/* ========================================== */
/* ADD COMPONENT */
/* ========================================== */

function addComponent(id) {
  const component = components.find((component) => component.id === id);

  if (!component) return;

  selectedBuild[component.category] = component.id;

  updateComponents();
  updateBuild();
}

/* ========================================== */
/* REMOVE COMPONENT */
/* ========================================== */

function removeComponent(category) {
  delete selectedBuild[category];

  updateComponents();
  updateBuild();
}

/* ========================================== */
/* UPDATE PROGRESS */
/* ========================================== */

function updateProgress() {
  const count = Object.keys(selectedBuild).length;
  const percentage = (count / CATEGORIES.length) * 100;

  selectedCountValue.textContent = count;
  progressFill.style.width = `${percentage}%`;

  progressBar.setAttribute("aria-valuenow", count);
}

/* ========================================== */
/* CALCULATE TOTAL */
/* ========================================== */

function calculateTotal() {
  const total = Object.values(selectedBuild).reduce((sum, id) => {
    const component = components.find((comp) => comp.id === id);

    return sum + (component ? component.price : 0);
  }, 0);

  buildTotalValue.textContent = formatCurrency(total);
}

/* ========================================== */
/* CHECK COMPATIBILITY */
/* ========================================== */

function checkCompatibility() {
  const cpu = components.find((comp) => comp.id === selectedBuild.cpu);

  const motherboard = components.find(
    (comp) => comp.id === selectedBuild.motherboard,
  );

  const ram = components.find((comp) => comp.id === selectedBuild.ram);

  const issues = [];
  const incompatibleCategories = new Set();

  if (cpu && motherboard) {
    if (cpu.specs.socket !== motherboard.specs.socket) {
      issues.push("CPU and motherboard sockets do not match.");

      incompatibleCategories.add("CPU");
      incompatibleCategories.add("Motherboard");
    }
  }

  if (ram && motherboard) {
    if (ram.specs.memoryType !== motherboard.specs.memoryType) {
      issues.push("RAM and motherboard memory types do not match.");

      incompatibleCategories.add("RAM");
      incompatibleCategories.add("Motherboard");
    }

    if (ram.specs.capacityGB > motherboard.specs.maxMemoryGB) {
      issues.push("RAM capacity exceeds motherboard limits.");

      incompatibleCategories.add("RAM");
      incompatibleCategories.add("Motherboard");
    }

    if (ram.specs.modules > motherboard.specs.memorySlots) {
      issues.push("Not enough memory slots.");

      incompatibleCategories.add("RAM");
      incompatibleCategories.add("Motherboard");
    }
  }

  compatibilityStatus.classList.remove("compatible", "incompatible");

  if (issues.length > 0) {
    compatibilityStatus.classList.add("incompatible");

    compatibilityStatus.innerHTML = `
      <i data-lucide="circle-x"></i>
      <span>Incompatible: ${[...incompatibleCategories].join(", ")}</span>
    `;

    buildMessage.textContent = issues.join(" ");
  } else if (!cpu || !motherboard || !ram) {
    compatibilityStatus.innerHTML = `
      <i data-lucide="triangle-alert"></i>
      <span>Compatibility pending</span>
    `;

    buildMessage.textContent =
      "Select a CPU, motherboard and RAM to check compatibility.";
  } else {
    compatibilityStatus.classList.add("compatible");

    compatibilityStatus.innerHTML = `
      <i data-lucide="circle-check"></i>
      <span>Basic checks passed</span>
    `;

    buildMessage.textContent = "CPU socket and RAM specifications match.";
  }

  lucide.createIcons();
}

/* ========================================== */
/* UPDATE COMPONENTS */
/* ========================================== */

function updateComponents() {
  const filtered = filterComponents();
  const sorted = sortComponents(filtered);

  renderComponents(sorted);
}

/* ========================================== */
/* UPDATE BUILD */
/* ========================================== */

function updateBuild() {
  renderBuild();
  updateProgress();
  calculateTotal();
  checkCompatibility();
}

/* ========================================== */
/* RESET BUILD */
/* ========================================== */

function resetBuild() {
  selectedBuild = {};

  saveData();

  updateComponents();
  updateBuild();
}

/* ========================================== */
/* RENDER BUILD MODAL */
/* ========================================== */

function renderBuildModal() {
  modalComponents.innerHTML = "";

  CATEGORIES.forEach((category) => {
    const component = components.find(
      (comp) => comp.id === selectedBuild[category.id],
    );

    if (!component) return;

    const item = document.createElement("article");
    item.className = "modal-component";

    item.innerHTML = `
    <div class="modal-component-image">
        <img src="${component.image}" alt="${component.name}" />
      </div>

      <div class="modal-component-info">
        <span class="modal-component-category">${category.name}</span>
        <h3>${component.name}</h3>
        <p>${formatComponentSpecs(component)}</p>
      </div>

      <strong class="modal-component-price">
        ${formatCurrency(component.price)}
      </strong> 
    `;

    modalComponents.appendChild(item);
  });

  if (modalComponents.children.length === 0) {
    modalComponents.innerHTML = `
      <p class="modal-empty-state">No components selected yet.</p>
    `;
  }

  modalSelectedCount.textContent = selectedCountValue.textContent;
  modalBuildTotal.textContent = buildTotalValue.textContent;

  const isCompatible = compatibilityStatus.classList.contains("compatible");
  const isIncompatible = compatibilityStatus.classList.contains("incompatible");

  modalCompatibility.classList.toggle("compatible", isCompatible);
  modalCompatibility.classList.toggle("incompatible", isIncompatible);

  const icon = isIncompatible
    ? "circle-x"
    : isCompatible
      ? "circle-check"
      : "triangle-alert";

  modalCompatibility.innerHTML = `
    <i data-lucide="${icon}"></i>

    <div>
      <h3>${compatibilityStatus.textContent.trim()}</h3>
      <p>${buildMessage.textContent}</p>
    </div>
  `;

  lucide.createIcons();
}

/* ========================================== */
/* OPEN BUILD MODAL */
/* ========================================== */

function openBuildModal() {
  renderBuildModal();

  buildModal.hidden = false;

  document.body.classList.add("modal-open");

  closeModalBtn.focus();
}

/* ========================================== */
/* CLOSE BUILD MODAL */
/* ========================================== */

function closeBuildModal() {
  buildModal.hidden = true;

  document.body.classList.remove("modal-open");

  viewBuildBtn.focus();
}

/* ========================================== */
/* EVENT LISTENERS */
/* ========================================== */

themeBtn.addEventListener("click", toggleTheme);

window.addEventListener("scroll", updateHeader);

categoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    updateCategory(tab.dataset.category);
  });
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;

  updateComponents();
});

sortSelect.addEventListener("change", () => {
  activeSort = sortSelect.value;

  updateComponents();
});

componentsGrid.addEventListener("click", (event) => {
  const addBtn = event.target.closest(".add-component-btn");

  if (!addBtn) return;

  const card = addBtn.closest(".component-card");
  const id = Number(card.dataset.id);

  addComponent(id);
});

selectedComponentsContainer.addEventListener("click", (event) => {
  const card = event.target.closest(".build-item");

  if (!card) return;

  const category = card.dataset.category;

  if (event.target.closest(".remove-component-btn")) {
    removeComponent(category);
  }

  if (event.target.closest(".select-component-btn")) {
    searchQuery = "";
    searchInput.value = "";

    updateCategory(category);

    componentsGrid.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
});

resetBtn.addEventListener("click", resetBuild);

viewBuildBtn.addEventListener("click", openBuildModal);

closeModalBtn.addEventListener("click", closeBuildModal);

continueBuildingBtn.addEventListener("click", closeBuildModal);

buildModal.addEventListener("click", (event) => {
  if (event.target === buildModal) {
    closeBuildModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !buildModal.hidden) {
    closeBuildModal();
  }
});

saveBuildBtn.addEventListener("click", () => {
  saveData();

  alert("Your build has been saved. Enjoy! ❤️");
});

document.addEventListener(
  "error",
  (event) => {
    const image = event.target;

    if (!(image instanceof HTMLImageElement)) return;

    const path = image.getAttribute("src") || "";

    if (!path.startsWith("assets/components/")) return;

    const categoryId = path.split("/")[2];

    const category = CATEGORIES.find((category) => category.id === categoryId);

    if (!category) return;

    const icon = document.createElement("i");
    icon.className = "component-image-fallback";
    icon.setAttribute("data-lucide", category.icon);

    image.replaceWith(icon);

    lucide.createIcons();
  },
  true,
);

/* ========================================== */
/* INITIALIZE APP */
/* ========================================== */

async function initApp() {
  loadData();

  document.body.classList.toggle("light-mode", currentTheme === "light");

  updateHeader();
  await fetchComponents();
  updateComponents();
  updateBuild();
}

initApp();
