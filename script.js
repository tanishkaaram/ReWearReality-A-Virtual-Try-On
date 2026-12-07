
document.addEventListener('DOMContentLoaded', () => {
    const uploadPhotoInput = document.getElementById('upload-photo');
    const uploadItemInput = document.getElementById('upload-item');
    const userPhotoImg = document.getElementById('user-photo');
    const fashionItemImg = document.getElementById('fashion-item');
    const tryOnBtn = document.getElementById('try-on-btn');
    const loader = document.getElementById('loader');
    const loaderText = document.getElementById('loader-text');
    const bringForwardBtn = document.getElementById('bring-forward-btn');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');

    const scaleSlider = document.getElementById('scale');
    const rotateSlider = document.getElementById('rotate');
    const moveXSlider = document.getElementById('move-x');
    const moveYSlider = document.getElementById('move-y');

    const cropControls = document.getElementById('crop-controls');
    const cropBtn = document.getElementById('crop-btn');

    const cropModal = document.getElementById('crop-modal');
    const cropTarget = document.getElementById('crop-target');
    const cancelCropBtn = document.getElementById('cancel-crop-btn');
    const applyCropBtn = document.getElementById('apply-crop-btn');

    let cropper = null;

    let isPhotoUploaded = false;
    let isItemUploaded = false;

    let currentX = 0;
    let currentY = 0;
    let currentScale = 1;
    let currentRotation = 0;

    let isDragging = false;
    let startX = 0;
    let startY = 0;

    // Handle user photo upload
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

    // Cloud API Background Remover via Vercel Serverless Function
    async function removeBackgroundAPI(base64Image) {
        const response = await fetch('/api/remove-bg', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                image_file_b64: base64Image
            })
        });

        if (!response.ok) {
            let errorMsg = `${response.status} ${response.statusText}`;

            try {
                const errData = await response.json();

                if (errData.error) {
                    errorMsg = errData.error;
                }
            } catch (e) {
                // Ignore JSON parsing errors
            }

            throw new Error(errorMsg);
        }

        const data = await response.json();

        return `data:image/png;base64,${data.result_b64}`;
    }

    // Handle fashion item upload and background removal
    uploadItemInput.addEventListener('change', (event) => {
        const file = event.target.files[0];

        if (file) {
            loader.classList.remove('hidden');
            fashionItemImg.classList.add('hidden');

            loaderText.innerHTML = 'Sending to Secure Cloud Server...';

            const reader = new FileReader();

            reader.onload = async (e) => {
                try {
                    const base64Image = e.target.result;

                    const processedDataUrl =
                        await removeBackgroundAPI(base64Image);

                    fashionItemImg.src = processedDataUrl;

                    fashionItemImg.onload = () => {
                        loader.classList.add('hidden');
                        fashionItemImg.classList.remove('hidden');

                        cropControls.classList.remove('hidden');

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

                    alert(
                        "API Error: " + error.message +
                        "\n\nPlease check server logs or try a different image."
                    );

                    loader.classList.add('hidden');
                    uploadItemInput.value = '';
                }
            };

            reader.readAsDataURL(file);
        }
    });

    function checkTryOnReadiness() {
        // Kept empty intentionally since buttons are now permanently visible.
    }

    // Download Logic
    downloadBtn.addEventListener('click', () => {
        const displayArea = document.getElementById('display-area');

        // Force the loader to be hidden just in case
        loader.classList.add('hidden');

        // Use html2canvas to capture the display area
        html2canvas(displayArea, {
            useCORS: true,
            backgroundColor: null
        }).then(canvas => {
            const link = document.createElement('a');

            link.download = 'my-virtual-tryon.png';
            link.href = canvas.toDataURL('image/png');

            link.click();
        });
    });

    // Reset Logic
    resetBtn.addEventListener('click', () => {
        isPhotoUploaded = false;
        isItemUploaded = false;

        currentX = 0;
        currentY = 0;
        currentScale = 1;
        currentRotation = 0;

        scaleSlider.value = 1;
        rotateSlider.value = 0;
        moveXSlider.value = 0;
        moveYSlider.value = 0;

        uploadPhotoInput.value = '';
        uploadItemInput.value = '';

        userPhotoImg.src = '';
        userPhotoImg.classList.add('hidden');

        fashionItemImg.src = '';
        fashionItemImg.classList.add('hidden');

        cropControls.classList.add('hidden');

        if (cropper) {
            cropper.destroy();
            cropper = null;
        }

        cropModal.classList.add('hidden');

        updateTransform();
        checkTryOnReadiness();
    });

    // Bring forward toggle to ensure item stays on top if needed
    let zIndexItem = 2;

    bringForwardBtn.addEventListener('click', () => {
        zIndexItem++;
        fashionItemImg.style.zIndex = zIndexItem;
    });

    // Cropper Logic
    cropBtn.addEventListener('click', () => {
        if (!isItemUploaded) return;

        cropTarget.src = fashionItemImg.src;
        cropModal.classList.remove('hidden');

        cropper = new Cropper(cropTarget, {
            viewMode: 1,
            background: true,
            autoCropArea: 0.8
        });
    });

    cancelCropBtn.addEventListener('click', () => {
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }

        cropModal.classList.add('hidden');
    });

    applyCropBtn.addEventListener('click', () => {
        if (cropper) {
            const canvas = cropper.getCroppedCanvas();

            fashionItemImg.src = canvas.toDataURL();

            cropper.destroy();
            cropper = null;

            cropModal.classList.add('hidden');

            updateTransform(); // Re-apply transforms
        }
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
    }, { passive: false });

    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;

        const touch = e.touches[0];

        currentX = touch.clientX - startX;
        currentY = touch.clientY - startY;

        updateTransform();
    }, { passive: false });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    checkTryOnReadiness();
});
