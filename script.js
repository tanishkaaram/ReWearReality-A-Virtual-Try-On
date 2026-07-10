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
    const moveXSlider = document.getElementById('move-x');
    const moveYSlider = document.getElementById('move-y');
    const apiKeyInput = document.getElementById('api-key');

    // Load API Key from LocalStorage
    if (localStorage.getItem('removebg-api-key')) {
        apiKeyInput.value = localStorage.getItem('removebg-api-key');
    }
    apiKeyInput.addEventListener('input', (e) => {
        localStorage.setItem('removebg-api-key', e.target.value);
    });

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

    // Cloud API Background Remover (Remove.bg)
    async function removeBackgroundAPI(file, apiKey) {
        const formData = new FormData();
        formData.append('size', 'auto');
        formData.append('image_file', file);

        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: {
                'X-Api-Key': apiKey
            },
            body: formData
        });

        if (!response.ok) {
            let errorMsg = `${response.status} ${response.statusText}`;
            try {
                const errData = await response.json();
                if (errData.errors && errData.errors[0]) {
                    errorMsg = errData.errors[0].title;
                }
            } catch (e) {}
            throw new Error(errorMsg);
        }

        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }

    // Handle fashion item upload and background removal
    uploadItemInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (file) {
            const apiKey = apiKeyInput.value.trim();
            if (!apiKey) {
                alert('Please enter your Remove.bg API Key first!');
                uploadItemInput.value = '';
                return;
            }

            loader.classList.remove('hidden');
            fashionItemImg.classList.add('hidden');
            loaderText.innerHTML = 'Sending to AI Cloud Server...';
            
            try {
                const processedDataUrl = await removeBackgroundAPI(file, apiKey);
                
                fashionItemImg.src = processedDataUrl;
                fashionItemImg.onload = () => {
                    loader.classList.add('hidden');
                    fashionItemImg.classList.remove('hidden');
                    isItemUploaded = true;
                    // Reset position
                    currentX = 0;
                    currentY = 0;
                    currentScale = 1;
                    currentRotation = 0;
                    scaleSlider.value = 1;
                    rotateSlider.value = 0;
                    moveXSlider.value = 0;
                    moveYSlider.value = 0;
                    updateTransform();
                    checkTryOnReadiness();
                };
            } catch (error) {
                console.error("Error processing image:", error);
                alert("API Error: " + error.message + "\n\nPlease check your API key or try a different image.");
                loader.classList.add('hidden');
                uploadItemInput.value = '';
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

    moveXSlider.addEventListener('input', (event) => {
        currentX = Number(event.target.value);
        updateTransform();
    });

    moveYSlider.addEventListener('input', (event) => {
        currentY = Number(event.target.value);
        updateTransform();
    });

    // Dragging Logic Updates Sliders Too
    fashionItemImg.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX - currentX;
        startY = e.clientY - currentY;
        e.preventDefault(); 
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        currentX = e.clientX - startX;
        currentY = e.clientY - startY;
        moveXSlider.value = currentX;
        moveYSlider.value = currentY;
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