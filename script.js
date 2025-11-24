// DOM Elements
const uploadArea = document.getElementById("uploadArea");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const previewContainer = document.getElementById("previewContainer");
const imagePreview = document.getElementById("imagePreview");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");
const uploadBtn = document.getElementById("uploadBtn");
const cancelBtn = document.getElementById("cancelBtn");
const errorMessage = document.getElementById("errorMessage");
const errorText = document.getElementById("errorText");
const galleryContainer = document.getElementById("galleryContainer");
const imageGallery = document.getElementById("imageGallery");

// Variables
let currentFile = null;
let uploadInProgress = false;
let uploadProgress = 0;
let progressInterval = null;

// Event Listeners
browseBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", handleFileSelect);
uploadArea.addEventListener("dragover", handleDragOver);
uploadArea.addEventListener("dragleave", handleDragLeave);
uploadArea.addEventListener("drop", handleDrop);
uploadBtn.addEventListener("click", startUpload);
cancelBtn.addEventListener("click", cancelUpload);

// Initialize gallery from localStorage
document.addEventListener("DOMContentLoaded", loadGalleryFromStorage);

// Functions
function handleDragOver(e) {
  e.preventDefault();
  uploadArea.classList.add("active");
}

function handleDragLeave(e) {
  e.preventDefault();
  uploadArea.classList.remove("active");
}

function handleDrop(e) {
  e.preventDefault();
  uploadArea.classList.remove("active");

  if (e.dataTransfer.files.length) {
    handleFiles(e.dataTransfer.files);
  }
}

function handleFileSelect(e) {
  if (e.target.files.length) {
    handleFiles(e.target.files);
  }
}

function handleFiles(files) {
  hideError();

  const file = files[0];

  // Validate file type
  if (!validateFileType(file)) {
    showError("Invalid file type. Please upload JPG, PNG, or GIF images only.");
    return;
  }

  // Validate file size (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    showError("File is too large. Please upload images smaller than 5MB.");
    return;
  }

  currentFile = file;
  displayPreview(file);
}

function validateFileType(file) {
  const acceptedTypes = ["image/jpeg", "image/png", "image/gif"];
  return acceptedTypes.includes(file.type);
}

function displayPreview(file) {
  const reader = new FileReader();

  reader.onload = function (e) {
    imagePreview.src = e.target.result;
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    previewContainer.style.display = "block";
    progressContainer.style.display = "none";
    uploadProgress = 0;
    progressBar.style.width = "0%";
  };

  reader.readAsDataURL(file);
}

function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function startUpload() {
  if (!currentFile || uploadInProgress) return;

  uploadInProgress = true;
  uploadBtn.disabled = true;
  progressContainer.style.display = "block";

  // Simulate upload progress
  progressInterval = setInterval(() => {
    uploadProgress += Math.random() * 10;
    if (uploadProgress >= 100) {
      uploadProgress = 100;
      clearInterval(progressInterval);
      completeUpload();
    }
    progressBar.style.width = uploadProgress + "%";
  }, 200);
}

function completeUpload() {
  uploadInProgress = false;
  uploadBtn.disabled = false;

  // Save to localStorage
  saveImageToStorage(currentFile, imagePreview.src);

  // Update gallery
  loadGalleryFromStorage();

  // Show success message
  showError("Upload completed successfully!", "success");

  // Reset after 2 seconds
  setTimeout(() => {
    previewContainer.style.display = "none";
    currentFile = null;
    hideError();
  }, 2000);
}

function cancelUpload() {
  if (progressInterval) {
    clearInterval(progressInterval);
  }

  uploadInProgress = false;
  uploadBtn.disabled = false;
  previewContainer.style.display = "none";
  currentFile = null;
  hideError();
}

function showError(message, type = "error") {
  errorText.textContent = message;
  errorMessage.style.display = "block";

  if (type === "success") {
    errorMessage.style.background = "rgba(76, 175, 80, 0.1)";
    errorMessage.style.borderLeftColor = "#4CAF50";
    errorMessage.style.color = "#2E7D32";
  } else {
    errorMessage.style.background = "rgba(255, 0, 0, 0.1)";
    errorMessage.style.borderLeftColor = "#d32f2f";
    errorMessage.style.color = "#d32f2f";
  }
}

function hideError() {
  errorMessage.style.display = "none";
}

// LocalStorage functions
function saveImageToStorage(file, dataUrl) {
  const images = getStoredImages();
  const imageData = {
    id: Date.now(),
    name: file.name,
    size: file.size,
    dataUrl: dataUrl,
    uploadedAt: new Date().toISOString(),
  };

  images.push(imageData);
  localStorage.setItem("uploadedImages", JSON.stringify(images));
}

function getStoredImages() {
  const stored = localStorage.getItem("uploadedImages");
  return stored ? JSON.parse(stored) : [];
}

function loadGalleryFromStorage() {
  const images = getStoredImages();

  if (images.length === 0) {
    galleryContainer.style.display = "none";
    return;
  }

  galleryContainer.style.display = "block";
  imageGallery.innerHTML = "";

  images.forEach((image) => {
    const galleryItem = document.createElement("div");
    galleryItem.className = "gallery-item";

    galleryItem.innerHTML = `
            <img src="${image.dataUrl}" alt="${image.name}" class="gallery-img">
            <button class="delete-btn" data-id="${image.id}">
                <i class="fas fa-times"></i>
            </button>
        `;

    imageGallery.appendChild(galleryItem);
  });

  // Add event listeners to delete buttons
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = parseInt(this.getAttribute("data-id"));
      deleteImage(id);
    });
  });
}

function deleteImage(id) {
  const images = getStoredImages();
  const updatedImages = images.filter((img) => img.id !== id);
  localStorage.setItem("uploadedImages", JSON.stringify(updatedImages));
  loadGalleryFromStorage();
}
