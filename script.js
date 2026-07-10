document.addEventListener('DOMContentLoaded', () => {
    const uploadPhotoInput = document.getElementById('upload-photo');
    const uploadItemInput = document.getElementById('upload-item');
    const userPhotoImg = document.getElementById('user-photo');
    const fashionItemImg = document.getElementById('fashion-item');
    const tryOnBtn = document.getElementById('try-on-btn');
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loader-text');
    const bringForwardBtn = document.getElementById('bring-forward-btn');

    const scaleSlider = document.getElementById('scale');
    const rotateSlider = document.getElementById('rotate');

    let isPhotoUploaded = false;
    let isItemUploaded = false;
    let currentX = 0;
    let currentY = 0;
    let currentScale = 1;
    let currentRotation = 0;

    let isDragging = false;
    let startX = 0, startY = 0;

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

    // Handle fashion item upload and background removal
    uploadItemInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (file) {
            // Show loader
            loader.classList.remove('hidden');
            fashionItemImg.classList.add('hidden');
            loaderText.innerHTML = 'Downloading AI Model & Processing...<br><small>(Might take a minute on first run)</small>';
            
            try {
                // Configure progress tracking and explicit publicPath to fix download errors
                const config = {
                    publicPath: 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.4.5/dist/',
                    progress: (key, current, total) => {
                        const percent = Math.round((current / total) * 100) || 0;
                        loaderText.innerHTML = `Processing AI Model: ${percent}%<br><small>Removing background...</small>`;
                    }
                };

                // Using imglyRemoveBackground from the global scope (loaded via CDN)
                const imageBlob = await imglyRemoveBackground(file, config);
                const url = URL.createObjectURL(imageBlob);
                
                fashionItemImg.src = url;
                fashionItemImg.onload = () => {
                    loader.classList.add('hidden');
                    fashionItemImg.classList.remove('hidden');
                    isItemUploaded = true;
                    // Reset position when new item uploaded
                    currentX = 0;
                    currentY = 0;
                    currentScale = 1;
                    currentRotation = 0;
                    scaleSlider.value = 1;
                    rotateSlider.value = 0;
                    updateTransform();
                    checkTryOnReadiness();
                };
            } catch (error) {
                console.error("Error removing background:", error);
                alert("The AI model failed to download or process. This can happen on slow networks or if your browser blocks it. Try again with a smaller image.");
                loader.classList.add('hidden');
            }
        }
    });

    function checkTryOnReadiness() {
        if (isPhotoUploaded && isItemUploaded) {
            tryOnBtn.classList.add('active');
            tryOnBtn.innerText = 'Ready to Try On!';
        } else {
            tryOnBtn.classList.remove('active');
            tryOnBtn.innerText = 'Upload both images first';
        }
    }

    // Bring forward toggle to ensure item stays on top if needed
    let zIndexItem = 2;
    bringForwardBtn.addEventListener('click', () => {
        zIndexItem++;
        fashionItemImg.style.zIndex = zIndexItem;
    });

    // Update transform function
    function updateTransform() {
        fashionItemImg.style.transform = `
            translate(-50%, -50%) 
            translateX(${currentX}px) 
            translateY(${currentY}px) 
            scale(${currentScale}) 
            rotate(${currentRotation}deg)
        `;
    }

    // Sliders
    scaleSlider.addEventListener('input', (event) => {
        currentScale = event.target.value;
        updateTransform();
    });

    rotateSlider.addEventListener('input', (event) => {
        currentRotation = event.target.value;
        updateTransform();
    });

    // Dragging Logic
    fashionItemImg.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX - currentX;
        startY = e.clientY - currentY;
        e.preventDefault(); // Prevent default dragging of image
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        currentX = e.clientX - startX;
        currentY = e.clientY - startY;
        updateTransform();
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });
    
    // Touch support for mobile dragging
    fashionItemImg.addEventListener('touchstart', (e) => {
        isDragging = true;
        const touch = e.touches[0];
        startX = touch.clientX - currentX;
        startY = touch.clientY - currentY;
        e.preventDefault();
    }, {passive: false});
    
    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const touch = e.touches[0];
        currentX = touch.clientX - startX;
        currentY = touch.clientY - startY;
        updateTransform();
    }, {passive: false});
    
    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    checkTryOnReadiness();
});