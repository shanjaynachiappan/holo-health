// DOM elements
const loginPage = document.getElementById('loginPage');
const aadhaarPage = document.getElementById('aadhaarPage');
const photoPage = document.getElementById('photoPage');
const successModal = document.getElementById('successModal');

// Login form elements
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const phoneInput = document.getElementById('phone');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

// Aadhaar form elements
const aadhaarForm = document.getElementById('aadhaarForm');
const uploadArea = document.getElementById('uploadArea');
const aadhaarFileInput = document.getElementById('aadhaarFile');
const fileSelected = document.getElementById('fileSelected');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFileBtn = document.getElementById('removeFile');
const uploadBtn = document.getElementById('uploadBtn');

// Navigation elements
const backToLoginBtn = document.getElementById('backToLogin');
const backToAadhaarBtn = document.getElementById('backToAadhaar');
const modalNextBtn = document.getElementById('modalNextBtn');

// Photo/Camera elements
const cameraVideo = document.getElementById('cameraVideo');
const captureCanvas = document.getElementById('captureCanvas');
const cameraStatus = document.getElementById('cameraStatus');
const cameraPreview = document.getElementById('cameraPreview');
const capturedPhoto = document.getElementById('capturedPhoto');
const captureBtn = document.getElementById('captureBtn');
const retakeBtn = document.getElementById('retakeBtn');
const verifyPhotoBtn = document.getElementById('verifyPhotoBtn');
const switchCameraBtn = document.getElementById('switchCameraBtn');

// Error message elements
const usernameError = document.getElementById('username-error');
const phoneError = document.getElementById('phone-error');
const emailError = document.getElementById('email-error');
const passwordError = document.getElementById('password-error');
const fileError = document.getElementById('file-error');
const cameraError = document.getElementById('camera-error');

// Validation patterns
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;

// Global variables
let selectedFile = null;
let currentUser = null;
let cameraStream = null;
let currentCamera = 0;
let cameras = [];
let capturedPhotoData = null;

// Utility functions
function showPage(pageToShow) {
    const pages = [loginPage, aadhaarPage, photoPage];
    pages.forEach(page => {
        page.classList.remove('active');
    });
    pageToShow.classList.add('active');
    
    // Reset any form states when switching pages
    if (pageToShow === loginPage) {
        resetLoginForm();
    } else if (pageToShow === aadhaarPage) {
        resetAadhaarForm();
    } else if (pageToShow === photoPage) {
        initializeCamera();
    }
}

function showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function hideError(errorElement) {
    errorElement.classList.remove('show');
    errorElement.textContent = '';
}

function addErrorStyling(input) {
    input.classList.remove('success');
    input.classList.add('error');
}

function addSuccessStyling(input) {
    input.classList.remove('error');
    input.classList.add('success');
}

function removeInputStyling(input) {
    input.classList.remove('error', 'success');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Login validation functions
function validateUsername() {
    const value = usernameInput.value.trim();
    
    if (value === '') {
        showError(usernameError, 'Username is required');
        addErrorStyling(usernameInput);
        return false;
    } else if (value.length < 3) {
        showError(usernameError, 'Username must be at least 3 characters');
        addErrorStyling(usernameInput);
        return false;
    } else {
        hideError(usernameError);
        addSuccessStyling(usernameInput);
        return true;
    }
}

function validatePhone() {
    const value = phoneInput.value.trim();
    
    if (value === '') {
        showError(phoneError, 'Phone number is required');
        addErrorStyling(phoneInput);
        return false;
    } else if (!phonePattern.test(value)) {
        showError(phoneError, 'Please enter a valid phone number');
        addErrorStyling(phoneInput);
        return false;
    } else {
        hideError(phoneError);
        addSuccessStyling(phoneInput);
        return true;
    }
}

function validateEmail() {
    const value = emailInput.value.trim();
    
    if (value === '') {
        showError(emailError, 'Email is required');
        addErrorStyling(emailInput);
        return false;
    } else if (!emailPattern.test(value)) {
        showError(emailError, 'Please enter a valid email address');
        addErrorStyling(emailInput);
        return false;
    } else {
        hideError(emailError);
        addSuccessStyling(emailInput);
        return true;
    }
}

function validatePassword() {
    const value = passwordInput.value.trim();
    
    if (value === '') {
        showError(passwordError, 'Password is required');
        addErrorStyling(passwordInput);
        return false;
    } else if (value.length < 6) {
        showError(passwordError, 'Password must be at least 6 characters');
        addErrorStyling(passwordInput);
        return false;
    } else {
        hideError(passwordError);
        addSuccessStyling(passwordInput);
        return true;
    }
}

// File validation function
function validateFile(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    
    if (!allowedTypes.includes(file.type)) {
        showError(fileError, 'Please upload a JPG, PNG, or PDF file');
        return false;
    }
    
    if (file.size > maxSize) {
        showError(fileError, 'File size must be less than 5MB');
        return false;
    }
    
    hideError(fileError);
    return true;
}

// File handling functions
function handleFileSelect(file) {
    if (validateFile(file)) {
        selectedFile = file;
        
        // Show file details
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        
        // Hide upload area and show file selected
        uploadArea.style.display = 'none';
        fileSelected.style.display = 'block';
        
        // Enable upload button
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Upload Aadhaar';
    }
}

function removeFile() {
    selectedFile = null;
    
    // Reset file input
    aadhaarFileInput.value = '';
    
    // Show upload area and hide file selected
    uploadArea.style.display = 'block';
    fileSelected.style.display = 'none';
    
    // Disable upload button
    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Upload Aadhaar';
    
    // Clear any errors
    hideError(fileError);
}

function resetLoginForm() {
    loginForm.reset();
    [usernameError, phoneError, emailError, passwordError].forEach(hideError);
    [usernameInput, phoneInput, emailInput, passwordInput].forEach(removeInputStyling);
}

function resetAadhaarForm() {
    removeFile();
    hideError(fileError);
}

// Camera functions
async function initializeCamera() {
    try {
        hideError(cameraError);
        
        // Get available cameras
        const devices = await navigator.mediaDevices.enumerateDevices();
        cameras = devices.filter(device => device.kind === 'videoinput');
        
        if (cameras.length > 1) {
            switchCameraBtn.style.display = 'inline-block';
        }
        
        // Start camera
        await startCamera();
        
    } catch (error) {
        console.error('Camera initialization error:', error);
        showError(cameraError, 'Unable to access camera. Please check permissions.');
        showCameraError();
    }
}

async function startCamera() {
    try {
        // Stop existing stream
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
        }
        
        // Show loading state
        cameraVideo.style.display = 'none';
        const container = document.querySelector('.camera-container');
        container.classList.add('loading');
        
        // Get camera stream
        const constraints = {
            video: {
                deviceId: cameras.length > 0 ? cameras[currentCamera].deviceId : undefined,
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            }
        };
        
        cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
        cameraVideo.srcObject = cameraStream;
        
        // Show video when loaded
        cameraVideo.onloadedmetadata = () => {
            container.classList.remove('loading', 'no-access');
            cameraVideo.style.display = 'block';
            updateCameraStatus('Position your face in the frame');
        };
        
    } catch (error) {
        console.error('Camera start error:', error);
        showError(cameraError, 'Camera access denied. Please allow camera permissions.');
        showCameraError();
    }
}

function showCameraError() {
    const container = document.querySelector('.camera-container');
    container.classList.remove('loading');
    container.classList.add('no-access');
    cameraVideo.style.display = 'none';
}

function updateCameraStatus(message) {
    cameraStatus.querySelector('.status-text').textContent = message;
}

function capturePhoto() {
    if (!cameraStream) {
        showError(cameraError, 'Camera not available');
        return;
    }
    
    const canvas = captureCanvas;
    const context = canvas.getContext('2d');
    const video = cameraVideo;
    
    // Set canvas dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Capture frame
    context.drawImage(video, 0, 0);
    
    // Convert to base64
    capturedPhotoData = canvas.toDataURL('image/jpeg', 0.8);
    
    // Show preview
    capturedPhoto.src = capturedPhotoData;
    cameraPreview.style.display = 'block';
    
    // Hide camera controls
    captureBtn.style.display = 'none';
    switchCameraBtn.style.display = 'none';
    
    // Update status
    updateCameraStatus('Photo captured! Review and verify.');
    
    console.log('Photo captured successfully');
}

function retakePhoto() {
    // Hide preview
    cameraPreview.style.display = 'none';
    capturedPhotoData = null;
    
    // Show camera controls
    captureBtn.style.display = 'inline-block';
    if (cameras.length > 1) {
        switchCameraBtn.style.display = 'inline-block';
    }
    
    // Update status
    updateCameraStatus('Position your face in the frame');
}

async function switchCamera() {
    if (cameras.length <= 1) return;
    
    currentCamera = (currentCamera + 1) % cameras.length;
    await startCamera();
}

function verifyPhoto() {
    if (!capturedPhotoData) {
        showError(cameraError, 'No photo captured');
        return;
    }
    
    // Show loading state
    verifyPhotoBtn.classList.add('loading');
    verifyPhotoBtn.textContent = 'Verifying...';
    verifyPhotoBtn.disabled = true;
    
    // Simulate face verification process
    setTimeout(() => {
        console.log('=== FACE VERIFICATION SUCCESSFUL ===');
        console.log('User:', currentUser.username);
        console.log('Photo captured and verified');
        console.log('Verification Time:', new Date().toISOString());
        console.log('Photo Data Length:', capturedPhotoData.length);
        console.log('===============================');
        
        // Stop camera
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        
        // Show success modal
        successModal.classList.add('show');
        
        // Reset button state
        verifyPhotoBtn.classList.remove('loading');
        verifyPhotoBtn.textContent = 'Verify Face';
        verifyPhotoBtn.disabled = false;
        
    }, 2500); // 2.5 seconds for verification simulation
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
}

// Event listeners for login form
usernameInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validateUsername();
    } else {
        hideError(usernameError);
        removeInputStyling(this);
    }
});

phoneInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validatePhone();
    } else {
        hideError(phoneError);
        removeInputStyling(this);
    }
});

emailInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validateEmail();
    } else {
        hideError(emailError);
        removeInputStyling(this);
    }
});

passwordInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validatePassword();
    } else {
        hideError(passwordError);
        removeInputStyling(this);
    }
});

// Event listeners for file upload
uploadArea.addEventListener('click', function() {
    aadhaarFileInput.click();
});

uploadArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

aadhaarFileInput.addEventListener('change', function(e) {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

removeFileBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    removeFile();
});

// Form submission handlers
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate all fields
    const isUsernameValid = validateUsername();
    const isPhoneValid = validatePhone();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    
    if (isUsernameValid && isPhoneValid && isEmailValid && isPasswordValid) {
        // Store user data
        currentUser = {
            username: usernameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value.trim(),
            loginTime: new Date().toISOString()
        };
        
        console.log('=== LOGIN SUCCESSFUL ===');
        console.log('User Data:', currentUser);
        console.log('========================');
        
        // Navigate to Aadhaar verification page
        setTimeout(() => {
            showPage(aadhaarPage);
        }, 500);
    } else {
        // Focus on first error field
        const firstErrorField = document.querySelector('.input-group input.error');
        if (firstErrorField) {
            firstErrorField.focus();
        }
    }
});

aadhaarForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (selectedFile) {
        // Show loading state
        uploadBtn.classList.add('loading');
        uploadBtn.textContent = 'Uploading...';
        uploadBtn.disabled = true;
        
        // Simulate upload process
        setTimeout(() => {
            console.log('=== AADHAAR UPLOAD SUCCESSFUL ===');
            console.log('File Name:', selectedFile.name);
            console.log('File Size:', formatFileSize(selectedFile.size));
            console.log('File Type:', selectedFile.type);
            console.log('Upload Time:', new Date().toISOString());
            console.log('User:', currentUser.username);
            console.log('===============================');
            
            // Show success modal
            successModal.classList.add('show');
            
            // Reset button state
            uploadBtn.classList.remove('loading');
            uploadBtn.textContent = 'Upload Aadhaar';
            uploadBtn.disabled = false;
        }, 2000);
    }
});

// Navigation event listeners
backToLoginBtn.addEventListener('click', function(e) {
    e.preventDefault();
    stopCamera();
    showPage(loginPage);
});

backToAadhaarBtn.addEventListener('click', function(e) {
    e.preventDefault();
    stopCamera();
    showPage(aadhaarPage);
});

// Camera event listeners
captureBtn.addEventListener('click', capturePhoto);
retakeBtn.addEventListener('click', retakePhoto);
verifyPhotoBtn.addEventListener('click', verifyPhoto);
switchCameraBtn.addEventListener('click', switchCamera);

modalNextBtn.addEventListener('click', function() {
    // Hide modal
    successModal.classList.remove('show');
    
    // Navigate to photo scanning page
    setTimeout(() => {
        showPage(photoPage);
    }, 300);
});

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Show login page first
    showPage(loginPage);
    
    // Focus on first input
    setTimeout(() => {
        usernameInput.focus();
    }, 100);
    
    // Add entrance animations
    const forms = document.querySelectorAll('.form-card');
    forms.forEach(form => {
        form.style.opacity = '0';
        form.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            form.style.transition = 'all 0.6s ease-out';
            form.style.opacity = '1';
            form.style.transform = 'translateY(0)';
        }, 200);
    });
});

// Close modal when clicking outside
successModal.addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.remove('show');
        setTimeout(() => {
            showPage(successPage);
        }, 300);
    }
});

// Function to show error message
function showError(errorElement, message) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

// Function to hide error message
function hideError(errorElement) {
    errorElement.classList.remove('show');
    errorElement.textContent = '';
}

// Function to add error styling to input
function addErrorStyling(input) {
    input.classList.remove('success');
    input.classList.add('error');
}

// Function to add success styling to input
function addSuccessStyling(input) {
    input.classList.remove('error');
    input.classList.add('success');
}

// Function to remove all styling from input
function removeInputStyling(input) {
    input.classList.remove('error', 'success');
}

// Validate individual fields
function validateUsername() {
    const value = usernameInput.value.trim();
    
    if (value === '') {
        showError(usernameError, 'Username is required');
        addErrorStyling(usernameInput);
        return false;
    } else if (value.length < 3) {
        showError(usernameError, 'Username must be at least 3 characters');
        addErrorStyling(usernameInput);
        return false;
    } else {
        hideError(usernameError);
        addSuccessStyling(usernameInput);
        return true;
    }
}

function validatePhone() {
    const value = phoneInput.value.trim();
    
    if (value === '') {
        showError(phoneError, 'Phone number is required');
        addErrorStyling(phoneInput);
        return false;
    } else if (!phonePattern.test(value)) {
        showError(phoneError, 'Please enter a valid phone number');
        addErrorStyling(phoneInput);
        return false;
    } else {
        hideError(phoneError);
        addSuccessStyling(phoneInput);
        return true;
    }
}

function validateEmail() {
    const value = emailInput.value.trim();
    
    if (value === '') {
        showError(emailError, 'Email is required');
        addErrorStyling(emailInput);
        return false;
    } else if (!emailPattern.test(value)) {
        showError(emailError, 'Please enter a valid email address');
        addErrorStyling(emailInput);
        return false;
    } else {
        hideError(emailError);
        addSuccessStyling(emailInput);
        return true;
    }
}

function validatePassword() {
    const value = passwordInput.value.trim();
    
    if (value === '') {
        showError(passwordError, 'Password is required');
        addErrorStyling(passwordInput);
        return false;
    } else if (value.length < 6) {
        showError(passwordError, 'Password must be at least 6 characters');
        addErrorStyling(passwordInput);
        return false;
    } else {
        hideError(passwordError);
        addSuccessStyling(passwordInput);
        return true;
    }
}

// Real-time validation on input
usernameInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validateUsername();
    } else {
        hideError(usernameError);
        removeInputStyling(this);
    }
});

phoneInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validatePhone();
    } else {
        hideError(phoneError);
        removeInputStyling(this);
    }
});

emailInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validateEmail();
    } else {
        hideError(emailError);
        removeInputStyling(this);
    }
});

passwordInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        validatePassword();
    } else {
        hideError(passwordError);
        removeInputStyling(this);
    }
});

// Focus effects - remove error styling when user focuses on input
usernameInput.addEventListener('focus', function() {
    hideError(usernameError);
});

phoneInput.addEventListener('focus', function() {
    hideError(phoneError);
});

emailInput.addEventListener('focus', function() {
    hideError(emailError);
});

passwordInput.addEventListener('focus', function() {
    hideError(passwordError);
});

// Form submission handler
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Validate all fields
    const isUsernameValid = validateUsername();
    const isPhoneValid = validatePhone();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    
    // Check if all fields are valid
    if (isUsernameValid && isPhoneValid && isEmailValid && isPasswordValid) {
        // Add loading state to button
        signInBtn.classList.add('loading');
        signInBtn.textContent = 'Signing In...';
        signInBtn.disabled = true;
        
        // Simulate loading delay (you can remove this in production)
        setTimeout(function() {
            // Get form data
            const formData = {
                username: usernameInput.value.trim(),
                phone: phoneInput.value.trim(),
                email: emailInput.value.trim(),
                password: passwordInput.value.trim(),
                timestamp: new Date().toISOString()
            };
            
            // Log the data to console
            console.log('=== LOGIN FORM SUBMISSION ===');
            console.log('Username:', formData.username);
            console.log('Phone:', formData.phone);
            console.log('Email:', formData.email);
            console.log('Password:', formData.password);
            console.log('Submission Time:', formData.timestamp);
            console.log('Full Form Data:', formData);
            console.log('============================');
            
            // Show success message (optional)
            alert('Login successful! Check console for submitted data.');
            
            // Reset button state
            signInBtn.classList.remove('loading');
            signInBtn.textContent = 'Sign In';
            signInBtn.disabled = false;
            
            // Optionally reset form
            // loginForm.reset();
            // Remove all styling from inputs
            // [usernameInput, phoneInput, emailInput, passwordInput].forEach(input => {
            //     removeInputStyling(input);
            // });
            
        }, 1500); // 1.5 second delay to show loading state
    } else {
        // Scroll to first error field
        const firstErrorField = document.querySelector('.input-group input.error');
        if (firstErrorField) {
            firstErrorField.focus();
            firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});

// Prevent form submission on Enter key if validation fails
loginForm.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        signInBtn.click();
    }
});

// Add smooth hover effects for inputs
const inputs = [usernameInput, phoneInput, emailInput, passwordInput];

inputs.forEach(input => {
    input.addEventListener('mouseenter', function() {
        if (!this.classList.contains('error') && !this.classList.contains('success')) {
            this.style.borderColor = '#c4c9d0';
        }
    });
    
    input.addEventListener('mouseleave', function() {
        if (!this.classList.contains('error') && !this.classList.contains('success')) {
            this.style.borderColor = '#e1e5e9';
        }
    });
});

// Close modal when clicking outside
successModal.addEventListener('click', function(e) {
    if (e.target === this) {
        this.classList.remove('show');
        
        // Check if we're coming from photo verification (final step)
        if (capturedPhotoData) {
            console.log('=== COMPLETE WORKFLOW FINISHED ===');
            console.log('User:', currentUser.username);
            console.log('Aadhaar verification: ✓ Completed');
            console.log('Face verification: ✓ Completed');
            console.log('Completion Time:', new Date().toISOString());
            console.log('================================');
            
            alert('All verifications completed successfully! Welcome to Health Portal.');
            
            // Reset everything and return to login
            setTimeout(() => {
                stopCamera();
                showPage(loginPage);
                currentUser = null;
                selectedFile = null;
                capturedPhotoData = null;
            }, 1000);
        } else {
            // Coming from Aadhaar verification, go to photo scanning
            setTimeout(() => {
                showPage(photoPage);
            }, 300);
        }
    }
});
