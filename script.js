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

    // Advanced Canvas-Based Background Remover (Flood Fill)
    // This prevents erasing colors inside the dress by only removing the outside contiguous background.
    function removeBackgroundCanvas(imgElement) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            
            const width = imgElement.naturalWidth || imgElement.width;
            const height = imgElement.naturalHeight || imgElement.height;
            canvas.width = width;
            canvas.height = height;
            
            ctx.drawImage(imgElement, 0, 0);
            
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;
            
            // Assume the top-left pixel is the background color
            const bgR = data[0];
            const bgG = data[1];
            const bgB = data[2];
            const tolerance = 45; // Generous tolerance for jpeg artifacts/shadows
            
            function matchStartColor(pixelPos) {
                const r = data[pixelPos];
                const g = data[pixelPos + 1];
                const b = data[pixelPos + 2];
                return Math.abs(r - bgR) < tolerance && 
                       Math.abs(g - bgG) < tolerance && 
                       Math.abs(b - bgB) < tolerance;
            }

            // Iterative Flood Fill to avoid Call Stack Overflow
            const visited = new Uint8Array(width * height);
            const stack = new Uint32Array(width * height * 2);
            let stackPtr = 0;

            function push(x, y) {
                stack[stackPtr++] = x;
                stack[stackPtr++] = y;
            }

            // Start filling from all 4 corners
            push(0, 0);
            push(width - 1, 0);
            push(0, height - 1);
            push(width - 1, height - 1);
            
            while (stackPtr > 0) {
                const y = stack[--stackPtr];
                const x = stack[--stackPtr];
                
                const index = y * width + x;
                if (visited[index]) continue;
                visited[index] = 1;
                
                const pixelPos = index * 4;
                if (matchStartColor(pixelPos)) {
                    data[pixelPos + 3] = 0; // Make transparent
                    
                    if (x > 0) push(x - 1, y);
                    if (x < width - 1) push(x + 1, y);
                    if (y > 0) push(x, y - 1);
                    if (y < height - 1) push(x, y + 1);
                }
            }
            
            ctx.putImageData(imageData, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        });
    }

    // Handle fashion item upload and background removal
    uploadItemInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            loader.classList.remove('hidden');
            fashionItemImg.classList.add('hidden');
            loaderText.innerHTML = 'Removing Background intelligently...';
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const tempImg = new Image();
                tempImg.onload = async () => {
                    try {
                        const processedDataUrl = await removeBackgroundCanvas(tempImg);
                        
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
                        alert("Failed to process image.");
                        loader.classList.add('hidden');
                    }
                };
                tempImg.src = e.target.result;
            };
            reader.readAsDataURL(file);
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