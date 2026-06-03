document.addEventListener('DOMContentLoaded', () => {
    const uploadPhotoInput = document.getElementById('upload-photo');
    const uploadItemInput = document.getElementById('upload-item');
    const userPhotoImg = document.getElementById('user-photo');
    const fashionItemImg = document.getElementById('fashion-item');
    const tryOnBtn = document.getElementById('try-on-btn');

    const moveXSlider = document.getElementById('move-x');
    const moveYSlider = document.getElementById('move-y');
    const scaleSlider = document.getElementById('scale');
    const rotateSlider = document.getElementById('rotate');

    let isPhotoUploaded = false;
    let isItemUploaded = false;
    let currentX = 0;
    let currentY = 0;
    let currentScale = 1;
    let currentRotation = 0;

    // Handle photo upload
    uploadPhotoInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                userPhotoImg.src = e.target.result;
                userPhotoImg.classList.remove('hidden');
                isPhotoUploaded = true;
                checkTryOnReadiness();
            };
            reader.readAsDataURL(file);
        }
    });

    // Handle fashion item upload
    uploadItemInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                fashionItemImg.src = e.target.result;
                fashionItemImg.classList.remove('hidden');
                isItemUploaded = true;
                checkTryOnReadiness();
            };
            reader.readAsDataURL(file);
        }
    });

    // Check if both images are uploaded to enable the try-on button
    function checkTryOnReadiness() {
        if (isPhotoUploaded && isItemUploaded) {
            tryOnBtn.style.backgroundColor = '#2196F3';
            tryOnBtn.style.cursor = 'pointer';
        } else {
            tryOnBtn.style.backgroundColor = '#ccc';
            tryOnBtn.style.cursor = 'not-allowed';
        }
    }

    // "Try On" button functionality
    tryOnBtn.addEventListener('click', () => {
        if (isPhotoUploaded && isItemUploaded) {
            updateTransform();
        } else {
            alert('Please upload both your photo and a fashion item first.');
        }
    });

    // Update the fashion item's transform based on slider values
    function updateTransform() {
        fashionItemImg.style.transform = `
            translate(-50%, -50%) 
            translateX(${currentX}px) 
            translateY(${currentY}px) 
            scale(${currentScale}) 
            rotate(${currentRotation}deg)
        `;
    }

    // Listen for changes on the sliders
    moveXSlider.addEventListener('input', (event) => {
        currentX = event.target.value;
        updateTransform();
    });

    moveYSlider.addEventListener('input', (event) => {
        currentY = event.target.value;
        updateTransform();
    });

    scaleSlider.addEventListener('input', (event) => {
        currentScale = event.target.value;
        updateTransform();
    });

    rotateSlider.addEventListener('input', (event) => {
        currentRotation = event.target.value;
        updateTransform();
    });

    // Initial check
    checkTryOnReadiness();
});